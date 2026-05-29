import type { Roulette, Participant, Option, Spin } from '@prisma/client'

export interface RouletteWithRelations extends Roulette {
  participants: Participant[]
  options: (Option & { participant: { name: string } })[]
  spins: (Spin & { winnerOption: { text: string } })[]
}

export interface UseRouletteReturn {
  roulette: Ref<RouletteWithRelations | null>
  loading: Ref<boolean>
  error: Ref<string | null>
  wsStatus: Ref<'connecting' | 'open' | 'closed'>
  fetchRoulette: (code: string) => Promise<void>
  joinRoulette: (code: string, name: string) => Promise<void>
  addOption: (code: string, text: string) => Promise<void>
  spin: (code: string) => Promise<{ spin: Spin & { winnerOption: { text: string } }; winnerOption: Option }>
  closeRoulette: (code: string) => Promise<void>
}

export function useRoulette(): UseRouletteReturn {
  const roulette = ref<RouletteWithRelations | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const wsStatus = ref<'connecting' | 'open' | 'closed'>('closed')
  const fingerprint = useFingerprint()

  const headers = computed(() => ({
    'X-Device-Fingerprint': fingerprint
  }))

  async function fetchRoulette(code: string) {
    loading.value = true
    error.value = null
    try {
      const data = await $fetch<{ roulette: RouletteWithRelations }>(`/api/roulettes/${code}`, {
        headers: headers.value
      })
      roulette.value = data.roulette
    } catch (e: any) {
      error.value = e?.statusMessage || 'Error fetching roulette'
    } finally {
      loading.value = false
    }
  }

  async function joinRoulette(code: string, name: string) {
    loading.value = true
    error.value = null
    try {
      await $fetch(`/api/roulettes/${code}/join`, {
        method: 'POST',
        body: { name },
        headers: headers.value
      })
      await fetchRoulette(code)
    } catch (e: any) {
      error.value = e?.statusMessage || 'Error joining roulette'
    } finally {
      loading.value = false
    }
  }

  async function addOption(code: string, text: string) {
    loading.value = true
    error.value = null
    try {
      await $fetch(`/api/roulettes/${code}/options`, {
        method: 'POST',
        body: { text },
        headers: headers.value
      })
      await fetchRoulette(code)
    } catch (e: any) {
      error.value = e?.statusMessage || 'Error adding option'
    } finally {
      loading.value = false
    }
  }

  async function spin(code: string) {
    loading.value = true
    error.value = null
    try {
      const result = await $fetch<{ spin: Spin & { winnerOption: { text: string } }; winnerOption: Option }>(`/api/roulettes/${code}/spin`, {
        method: 'POST',
        headers: headers.value
      })
      await fetchRoulette(code)
      return result
    } catch (e: any) {
      error.value = e?.statusMessage || 'Error spinning'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function closeRoulette(code: string) {
    loading.value = true
    error.value = null
    try {
      await $fetch(`/api/roulettes/${code}/close`, {
        method: 'POST',
        headers: headers.value
      })
      await fetchRoulette(code)
    } catch (e: any) {
      error.value = e?.statusMessage || 'Error closing roulette'
    } finally {
      loading.value = false
    }
  }

  return {
    roulette,
    loading,
    error,
    wsStatus,
    fetchRoulette,
    joinRoulette,
    addOption,
    spin,
    closeRoulette
  }
}
