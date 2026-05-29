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

  const roulette = await prisma.roulette.findUnique({
    where: { code },
    include: {
      options: true
    }
  })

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

  if (roulette.options.length < 2) {
    throw createError({ statusCode: 400, statusMessage: 'Need at least 2 options to spin' })
  }

  const winnerIndex = Math.floor(Math.random() * roulette.options.length)
  const winnerOption = roulette.options[winnerIndex]

  const spin = await prisma.spin.create({
    data: {
      rouletteId: roulette.id,
      winnerOptionId: winnerOption.id
    },
    include: {
      winnerOption: {
        select: { text: true }
      }
    }
  })

  return { spin, winnerOption }
})
