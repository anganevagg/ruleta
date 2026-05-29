import { z } from 'zod'
import { prisma } from '~/server/utils/prisma'

const bodySchema = z.object({
  text: z.string().min(1).max(500)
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

  const participant = await prisma.participant.findUnique({
    where: {
      rouletteId_deviceFingerprint: {
        rouletteId: roulette.id,
        deviceFingerprint: fingerprint
      }
    }
  })
  if (!participant) {
    throw createError({ statusCode: 403, statusMessage: 'Not a participant' })
  }

  const option = await prisma.option.create({
    data: {
      rouletteId: roulette.id,
      participantId: participant.id,
      text: parsed.data.text
    },
    include: {
      participant: {
        select: { name: true }
      }
    }
  })

  return { option }
})
