import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const fingerprint = getHeader(event, 'x-device-fingerprint')
  
  if (!fingerprint) {
    return { roulettes: [] }
  }

  // Buscar participantes con este fingerprint y obtener sus ruletas
  const participants = await prisma.participant.findMany({
    where: { deviceFingerprint: fingerprint },
    select: { rouletteId: true }
  })

  const rouletteIds = participants.map(p => p.rouletteId)

  if (!rouletteIds.length) {
    return { roulettes: [] }
  }

  const roulettes = await prisma.roulette.findMany({
    where: { id: { in: rouletteIds } },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: {
          participants: true,
          options: true,
          spins: true
        }
      }
    }
  })

  return { roulettes }
})
