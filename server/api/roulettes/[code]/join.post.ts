import { z } from 'zod'
import { prisma } from '~/server/utils/prisma'

const bodySchema = z.object({
  name: z.string().min(1).max(100)
})

export default defineEventHandler(async (event) => {
  const code = getRouterParam(event, 'code')
  if (!code) {
    throw createError({ statusCode: 400, statusMessage: 'Code required' })
  }

  const fingerprint = getHeader(event, 'x-device-fingerprint')
  if (!fingerprint) {
    throw createError({ statusCode: 400, statusMessage: 'Fingerprint required' })
  }

  const body = await readBody(event)
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid body' })
  }

  const roulette = await prisma.roulette.findUnique({ where: { code } })
  if (!roulette) {
    throw createError({ statusCode: 404, statusMessage: 'Roulette not found' })
  }
  if (roulette.status === 'closed') {
    throw createError({ statusCode: 403, statusMessage: 'Roulette is closed' })
  }

  let participant = await prisma.participant.findUnique({
    where: {
      rouletteId_deviceFingerprint: {
        rouletteId: roulette.id,
        deviceFingerprint: fingerprint
      }
    }
  })

  if (!participant) {
    participant = await prisma.participant.create({
      data: {
        rouletteId: roulette.id,
        name: parsed.data.name,
        deviceFingerprint: fingerprint
      }
    })
  }

  return { participant }
})
