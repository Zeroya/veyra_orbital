import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'
import type { ReservationInput } from '../../shared/reservation.ts'

const { Pool } = pg

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function referenceCode() {
  const bytes = new Uint32Array(4)
  crypto.getRandomValues(bytes)
  let code = 'VY-'
  for (const value of bytes) {
    code += alphabet[value % alphabet.length]
  }
  return code
}

export function createPool(databaseUrl: string) {
  return new Pool({ connectionString: databaseUrl })
}

export async function ensureSchema(pool: pg.Pool) {
  const schemaPath = resolve(dirname(fileURLToPath(import.meta.url)), '../db/schema.sql')
  const sql = readFileSync(schemaPath, 'utf8')
  await pool.query(sql)
}

export async function insertReservation(pool: pg.Pool, input: ReservationInput) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const id = crypto.randomUUID()
    const reference = referenceCode()
    try {
      const result = await pool.query<{ id: string; reference: string }>(
        `INSERT INTO reservations
          (id, reference, mission_id, cabin, full_name, email, phone, party_size, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING id, reference`,
        [
          id,
          reference,
          input.missionId,
          input.cabin,
          input.fullName,
          input.email,
          input.phone.length > 0 ? input.phone : null,
          input.partySize,
          input.notes,
        ],
      )
      const row = result.rows[0]
      if (!row) {
        throw new Error('The reservation was not stored.')
      }
      return row
    } catch (error) {
      const code = typeof error === 'object' && error && 'code' in error ? error.code : undefined
      if (code === '23505' && attempt < 3) {
        continue
      }
      throw error
    }
  }
  throw new Error('The reservation was not stored.')
}
