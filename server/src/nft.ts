import {
  encodeFunctionData,
  getAddress,
  hexToBigInt,
  isAddress,
  keccak256,
  stringToBytes,
  type Address,
  type Hex,
} from 'viem'
import { z } from 'zod'

const cabins = ['dawn', 'meridian', 'apogee'] as const
const uint256Max = (1n << 256n) - 1n

const addressSchema = z
  .string()
  .trim()
  .refine(isAddress, 'Enter a valid wallet address.')
  .transform((value) => getAddress(value))

const weiSchema = z
  .string()
  .trim()
  .regex(/^[1-9]\d*$/, 'Amount must be a positive whole number of wei.')
  .refine((value) => BigInt(value) <= uint256Max, 'Amount does not fit in a uint256.')

const seatInputSchema = z.object({
  kind: z.literal('seat'),
  owner: addressSchema,
  reservationReference: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9-]{4,32}$/, 'Reservation reference must be 4–32 letters, digits, or hyphens.'),
  missionId: z.string().trim().min(1).max(40),
  cabin: z.enum(cabins),
})

const backingInputSchema = z.object({
  kind: z.literal('backing'),
  owner: addressSchema,
  amountWei: weiSchema,
  note: z.string().trim().max(120).optional(),
})

export const createNftInputSchema = z.discriminatedUnion('kind', [seatInputSchema, backingInputSchema])

export type CreateNftInput = z.infer<typeof createNftInputSchema>

export type NftAttribute = {
  trait_type: string
  value: string
}

export type IssuedNft = {
  kind: 'seat' | 'backing'
  tokenId: string
  owner: Address
  metadata: {
    name: string
    description: string
    attributes: NftAttribute[]
  }
  metadataUri: string
  mintCalldata: Hex
}

export type FieldIssue = {
  path: string
  message: string
}

export type CreateNftResult = { ok: true; nft: IssuedNft } | { ok: false; issues: FieldIssue[] }

const mintAbi = [
  {
    type: 'function',
    name: 'mint',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'tokenId', type: 'uint256' },
      { name: 'kind', type: 'string' },
      { name: 'uri', type: 'string' },
    ],
    outputs: [],
  },
] as const

function tokenIdFor(kind: IssuedNft['kind'], owner: Address, salt: string): bigint {
  return hexToBigInt(keccak256(stringToBytes(`${kind}:${owner}:${salt}`)))
}

function issue(input: CreateNftInput): IssuedNft {
  const salt = input.kind === 'seat'
    ? `${input.reservationReference}:${input.missionId}:${input.cabin}`
    : `${input.amountWei}:${input.note ?? ''}`
  const tokenId = tokenIdFor(input.kind, input.owner, salt)
  const metadataUri = `urn:veyra:nft:${tokenId.toString()}`
  const metadata = input.kind === 'seat'
    ? {
        name: `Veyra Seat ${input.reservationReference}`,
        description: 'Seat on a Veyra Orbital mission, paid in crypto.',
        attributes: [
          { trait_type: 'Kind', value: 'Seat' },
          { trait_type: 'Mission', value: input.missionId },
          { trait_type: 'Cabin', value: input.cabin },
          { trait_type: 'Reservation', value: input.reservationReference },
        ],
      }
    : {
        name: 'Veyra Backing',
        description: 'Crypto invested in the Veyra Orbital program. This record does not promise a return.',
        attributes: [
          { trait_type: 'Kind', value: 'Backing' },
          { trait_type: 'Amount', value: `${input.amountWei} wei` },
        ],
      }

  return {
    kind: input.kind,
    tokenId: tokenId.toString(),
    owner: input.owner,
    metadata,
    metadataUri,
    mintCalldata: encodeFunctionData({
      abi: mintAbi,
      functionName: 'mint',
      args: [input.owner, tokenId, input.kind, metadataUri],
    }),
  }
}

export function createNft(input: unknown): CreateNftResult {
  const parsed = createNftInputSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      issues: parsed.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    }
  }
  return { ok: true, nft: issue(parsed.data) }
}
