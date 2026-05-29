<template>
  <v-container>
    <div v-if="loading && !roulette" class="text-center py-12 text-medium-emphasis">
      <v-progress-circular indeterminate color="primary" size="48" class="mb-4" />
      <p>Cargando ruleta...</p>
    </div>
    <div v-else-if="error && !roulette" class="text-center py-12">
      <v-icon icon="mdi-alert-circle" size="48" color="error" class="mb-2" />
      <p class="text-error">{{ error }}</p>
      <v-btn to="/" color="primary" class="mt-4">Volver al inicio</v-btn>
    </div>

    <template v-if="roulette">
      <!-- Header -->
      <v-card color="surface" elevation="4" class="mb-6">
        <v-card-text>
          <div class="d-flex align-center justify-space-between flex-wrap ga-2">
            <div class="d-flex align-center">
              <v-avatar color="primary" class="mr-4">
                <v-icon icon="mdi-creation" />
              </v-avatar>
              <div>
                <h1 class="text-h5 font-weight-bold">{{ roulette.title }}</h1>
                <div class="d-flex align-center ga-2 mt-1">
                  <v-chip size="small" color="primary" variant="tonal">
                    {{ roulette.code }}
                  </v-chip>
                  <v-chip size="small" :color="roulette.status === 'open' ? 'success' : 'grey'" variant="tonal">
                    {{ roulette.status === 'open' ? 'Abierta' : 'Cerrada' }}
                  </v-chip>
                </div>
              </div>
            </div>
            <v-btn v-if="roulette.status === 'open'" @click="closeRoulette(roulette.code)" variant="tonal" color="error">
              <v-icon icon="mdi-close-circle" start />
              Cerrar Ruleta
            </v-btn>
          </div>
        </v-card-text>
      </v-card>

      <!-- Join Wizard (shown if not participant) -->
      <JoinWizard
        v-if="!isParticipant"
        :roulette-title="roulette.title"
        :joining="joining"
        :join-error="joinError"
        @join="doJoin"
      />

      <template v-else>
        <v-row>
          <!-- Left Column -->
          <v-col cols="12" md="4">
            <ParticipantList :participants="roulette.participants" />
            
            <RouletteWheel
              v-if="roulette.status === 'open'"
              :options="activeOptions"
              :winner-index="winnerIndex"
              :disabled="spinning"
              @spin="doSpin"
              @spin-complete="onSpinComplete"
              class="mt-4"
            />
            
            <WinnerDisplay :spins="roulette.spins" class="mt-4" />
          </v-col>

          <!-- Right Column -->
          <v-col cols="12" md="8">
            <OptionList :options="roulette.options" :highlighted-option-id="lastWinner?.id" />
            
            <v-card v-if="roulette.status === 'open'" color="surface" elevation="4" class="mt-4">
              <v-card-text>
                <h3 class="text-h6 font-weight-bold mb-4 d-flex align-center">
                  <v-icon icon="mdi-plus-circle" color="success" class="mr-2" />
                  Agregar Opción
                </h3>
                <v-form @submit.prevent="submitOption">
                  <v-text-field
                    v-model="newOption"
                    label="Nueva opción"
                    placeholder="Ej: Pizza, Sushi, Hamburguesas..."
                    required
                    maxlength="500"
                    prepend-inner-icon="mdi-lightbulb"
                    variant="outlined"
                    class="mb-4"
                  />
                  <v-btn
                    type="submit"
                    :loading="addingOption"
                    color="success"
                    size="large"
                    block
                  >
                    <v-icon icon="mdi-plus" start />
                    {{ addingOption ? 'Agregando...' : 'Agregar Opción' }}
                  </v-btn>
                </v-form>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </template>
    </template>
  </v-container>
</template>

<script setup lang="ts">
const route = useRoute()
const code = route.params.code as string
const { roulette, loading, error, fetchRoulette, joinRoulette, addOption, spin, closeRoulette } = useRoulette()

const joining = ref(false)
const joinError = ref('')
const newOption = ref('')
const addingOption = ref(false)
const spinning = ref(false)
const winnerIndex = ref<number | null>(null)
const lastWinner = ref<{ id: number; text: string } | null>(null)

const fingerprint = useFingerprint()

const isParticipant = computed(() => {
  if (!roulette.value) return false
  return roulette.value.participants.some(p => p.deviceFingerprint === fingerprint)
})

const activeOptions = computed(() => {
  if (!roulette.value) return []
  return roulette.value.options
})

onMounted(() => {
  fetchRoulette(code)
  connectWebSocket()
})

let ws: WebSocket | null = null

function connectWebSocket() {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  const url = `${protocol}//${window.location.host}/ws/roulette/${code}?code=${code}`
  ws = new WebSocket(url)

  ws.onopen = () => {
    console.log('WS connected')
  }

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data)
      if (data.type === 'option_added' || data.type === 'participant_joined' || data.type === 'spin_result') {
        fetchRoulette(code)
      }
    } catch {
      // ignore
    }
  }

  ws.onclose = () => {
    console.log('WS closed')
    setTimeout(() => connectWebSocket(), 3000)
  }
}

onBeforeUnmount(() => {
  if (ws) {
    ws.close()
    ws = null
  }
})

async function doJoin(name: string) {
  joining.value = true
  joinError.value = ''
  try {
    await joinRoulette(code, name)
  } catch (e: any) {
    joinError.value = e?.statusMessage || 'Error al unirse'
  } finally {
    joining.value = false
  }
}

async function submitOption() {
  addingOption.value = true
  try {
    await addOption(code, newOption.value)
    newOption.value = ''
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'option_added' }))
    }
  } finally {
    addingOption.value = false
  }
}

async function doSpin() {
  spinning.value = true
  winnerIndex.value = null
  try {
    const result = await spin(code)
    if (result?.winnerOption) {
      const idx = roulette.value?.options.findIndex(o => o.id === result.winnerOption.id) ?? -1
      if (idx !== -1) {
        winnerIndex.value = idx
      } else {
        spinning.value = false
      }
    } else {
      spinning.value = false
    }
  } catch (e: any) {
    error.value = e?.statusMessage || 'Error spinning'
    spinning.value = false
  }
}

function onSpinComplete(winner: { id: number; text: string }) {
  lastWinner.value = winner
  spinning.value = false
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type: 'spin_result' }))
  }
}
</script>
