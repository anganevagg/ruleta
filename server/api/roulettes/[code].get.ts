import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const code = getRouterParam(event, 'code')
  if (!code) {
    throw createError({ statusCode: 400, statusMessage: 'Code required' })
  }

  const roulette = await prisma.roulette.findUnique({
    where: { code },
    include: {
      participants: {
        orderBy: { createdAt: 'asc' }
      },
      options: {
        orderBy: { createdAt: 'asc' },
        include: {
          participant: {
            select: { name: true }
          }
        }
      },
      spins: {
        orderBy: { createdAt: 'asc' },
        include: {
          winnerOption: {
            select: { text: true }
          }
        }
      }
    }
  })

  if (!roulette) {
    throw createError({ statusCode: 404, statusMessage: 'Roulette not found' })
  }

  return { roulette }
})
