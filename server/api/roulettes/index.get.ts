import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async () => {
  const roulettes = await prisma.roulette.findMany({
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
