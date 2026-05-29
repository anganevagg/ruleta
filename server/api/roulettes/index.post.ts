import { z } from 'zod'
import { prisma } from '~/server/utils/prisma'
import { generateShortCode } from '~/server/utils/shortCode'

const bodySchema = z.object({
  title: z.string().min(1).max(200),
  creatorName: z.string().min(1).max(100).optional()
})

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid body' })
  }

  let code = generateShortCode()
  let attempts = 0
  while (attempts < 5) {
    const existing = await prisma.roulette.findUnique({ where: { code } })
    if (!existing) break
    code = generateShortCode()
    attempts++
  }

  const fingerprint = getHeader(event, 'x-device-fingerprint')

  const roulette = await prisma.roulette.create({
    data: {
      code,
      title: parsed.data.title,
      status: 'open',
      ...(parsed.data.creatorName && fingerprint
        ? {
            participants: {
              create: {
                name: parsed.data.creatorName.trim(),
                deviceFingerprint: fingerprint
              }
            }
          }
        : {})
    }
  })

  return { roulette }
})
