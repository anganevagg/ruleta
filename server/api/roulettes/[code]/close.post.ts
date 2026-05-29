import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const code = getRouterParam(event, 'code')
  if (!code) {
    throw createError({ statusCode: 400, statusMessage: 'Code required' })
  }

  const fingerprint = getHeader(event, 'x-device-fingerprint')
  if (!fingerprint) {
    throw createError({ statusCode: 400, statusMessage: 'Fingerprint required' })
  }

  const roulette = await prisma.roulette.findUnique({ where: { code } })
  if (!roulette) {
    throw createError({ statusCode: 404, statusMessage: 'Roulette not found' })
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

  const updated = await prisma.roulette.update({
    where: { id: roulette.id },
    data: { status: 'closed' }
  })

  return { roulette: updated }
})
