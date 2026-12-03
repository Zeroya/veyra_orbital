import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { fieldErrors, reservationSchema } from '../../shared/reservation.ts'
import { createPool, ensureSchema, insertReservation } from './db.ts'

const port = Number(process.env.PORT) || 8787
const databaseUrl = process.env.DATABASE_URL

if (!databaseUrl) {
  console.error('DATABASE_URL is not set.')
  process.exit(1)
}

const pool = createPool(databaseUrl)

function send(response: ServerResponse, status: number, body: unknown) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
  })
  response.end(JSON.stringify(body))
}

function readBody(request: IncomingMessage) {
  return new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = []
    let size = 0
    request.on('data', (chunk: Buffer) => {
      size += chunk.length
      if (size > 20_000) {
        reject(new Error('body too large'))
        request.destroy()
        return
      }
      chunks.push(chunk)
    })
    request.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    request.on('error', reject)
  })
}

const server = createServer((request, response) => {
  void handle(request, response)
})

async function handle(request: IncomingMessage, response: ServerResponse) {
  const url = new URL(request.url ?? '/', 'http://localhost')
  if (request.method === 'OPTIONS' && url.pathname === '/api/reservations') {
    send(response, 204, {})
    return
  }
  if (url.pathname !== '/api/reservations') {
    send(response, 404, { message: 'Not found.' })
    return
  }
  if (request.method !== 'POST') {
    send(response, 405, { message: 'Use POST.' })
    return
  }

  let payload: unknown
  try {
    payload = JSON.parse(await readBody(request))
  } catch {
    send(response, 400, { errors: { form: 'Send the reservation as JSON.' } })
    return
  }

  const parsed = reservationSchema.safeParse(payload)
  if (!parsed.success) {
    send(response, 400, { errors: fieldErrors(parsed.error) })
    return
  }

  try {
    const stored = await insertReservation(pool, parsed.data)
    send(response, 201, stored)
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Reservation insert failed.')
    send(response, 500, { message: 'The request did not go through. Nothing was held.' })
  }
}

await ensureSchema(pool)
server.listen(port, () => {
  console.log(`Reservations API listening on ${port}`)
})
