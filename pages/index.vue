<template>
  <v-container class="d-flex flex-column align-center justify-center" style="min-height: 80vh;">
    <!-- Main Card with Tabs -->
    <v-card max-width="500" width="100%" class="mx-auto mb-8" elevation="8" color="surface">
      <!-- Header -->
      <v-card-item class="text-center pt-6">
        <v-icon icon="mdi-creation" size="48" color="primary" class="mb-4" />
        <v-card-title class="text-h4 font-weight-bold">Ruleta de Decisiones</v-card-title>
        <v-card-subtitle class="text-medium-emphasis mt-2">
          Crea una ruleta, invita a tus amigos y decide juntos.
        </v-card-subtitle>
      </v-card-item>

      <!-- Tabs -->
      <v-tabs v-model="activeTab" color="primary" align-tabs="center" class="mt-4">
        <v-tab value="create">
          <v-icon icon="mdi-plus-circle" class="mr-2" />
          Crear Ruleta
        </v-tab>
        <v-tab value="join">
          <v-icon icon="mdi-login" class="mr-2" />
          Unirse a Ruleta
        </v-tab>
      </v-tabs>

      <v-card-text class="pa-6">
        <v-window v-model="activeTab">
          <!-- Tab: Crear -->
          <v-window-item value="create">
            <v-form @submit.prevent="createRoulette">
              <v-text-field
                v-model="title"
                label="Título de la ruleta"
                placeholder="Ej: ¿Dónde cenamos hoy?"
                required
                maxlength="200"
                prepend-inner-icon="mdi-pencil"
                variant="outlined"
                class="mb-4"
              />
              <v-btn
                type="submit"
                :loading="creating"
                color="primary"
                size="large"
                block
              >
                <v-icon icon="mdi-plus" start />
                {{ creating ? 'Creando...' : 'Crear Ruleta' }}
              </v-btn>
            </v-form>
            <v-alert v-if="createError" type="error" class="mt-4" variant="tonal">{{ createError }}</v-alert>
          </v-window-item>

          <!-- Tab: Unirse -->
          <v-window-item value="join">
            <v-form @submit.prevent="joinRoulette">
              <v-text-field
                v-model="joinCode"
                label="Código de la ruleta"
                placeholder="Ej: ABC123"
                required
                maxlength="6"
                prepend-inner-icon="mdi-key-variant"
                variant="outlined"
                class="mb-4"
              />
              <v-btn
                type="submit"
                :loading="joining"
                color="secondary"
                size="large"
                block
              >
                <v-icon icon="mdi-login" start />
                {{ joining ? 'Uniendo...' : 'Unirse a Ruleta' }}
              </v-btn>
            </v-form>
            <v-alert v-if="joinError" type="error" class="mt-4" variant="tonal">{{ joinError }}</v-alert>
          </v-window-item>
        </v-window>
      </v-card-text>
    </v-card>

    <!-- My Roulettes Section -->
    <v-card v-if="myRoulettes.length || myLoading" max-width="500" width="100%" class="mx-auto" elevation="4" color="surface">
      <v-card-title class="d-flex align-center">
        <v-icon icon="mdi-history" color="primary" class="mr-2" />
        Mis Ruletas
        <v-spacer />
        <v-chip size="small" color="primary" variant="tonal">{{ myRoulettes.length }}</v-chip>
      </v-card-title>
      
      <v-card-text>
        <div v-if="myLoading" class="text-center py-4">
          <v-progress-circular indeterminate color="primary" size="24" />
          <span class="ml-2 text-medium-emphasis">Cargando...</span>
        </div>
        
        <div v-else-if="!myRoulettes.length" class="text-center py-4">
          <v-icon icon="mdi-clipboard-text-off" size="32" color="medium-emphasis" class="mb-2" />
          <p class="text-medium-emphasis text-body-2">Aún no te has unido a ninguna ruleta.</p>
        </div>
        
        <v-list v-else color="surface">
          <v-list-item
            v-for="r in myRoulettes"
            :key="r.id"
            :to="`/roulette/${r.code}`"
            class="mb-2 rounded-lg"
            color="surface"
          >
            <template #prepend>
              <v-avatar color="primary" variant="tonal" size="36">
                <v-icon icon="mdi-dice-multiple" size="small" />
              </v-avatar>
            </template>
            
            <v-list-item-title class="font-weight-medium">{{ r.title }}</v-list-item-title>
            <v-list-item-subtitle class="text-caption">
              <span class="font-weight-medium">{{ r.code }}</span>
              ·
              <v-chip
                size="x-small"
                :color="r.status === 'open' ? 'success' : 'grey'"
                variant="tonal"
                class="ml-1"
              >
                {{ r.status === 'open' ? 'Abierta' : 'Cerrada' }}
              </v-chip>
            </v-list-item-subtitle>
            
            <template #append>
              <div class="d-flex ga-1">
                <v-chip size="x-small" color="primary" variant="tonal">
                  <v-icon icon="mdi-account-group" size="x-small" start />
                  {{ r._count.participants }}
                </v-chip>
                <v-chip size="x-small" color="secondary" variant="tonal">
                  <v-icon icon="mdi-sync" size="x-small" start />
                  {{ r._count.spins }}
                </v-chip>
              </div>
            </template>
          </v-list-item>
        </v-list>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script setup lang="ts">
const activeTab = ref('create')
const title = ref('')
const joinCode = ref('')
const creating = ref(false)
const joining = ref(false)
const createError = ref('')
const joinError = ref('')
const myRoulettes = ref<any[]>([])
const myLoading = ref(false)
const router = useRouter()

// Fetch user's roulettes
const fingerprint = useFingerprint()

onMounted(async () => {
  if (!fingerprint) return
  myLoading.value = true
  try {
    const data = await $fetch<{ roulettes: any[] }>('/api/roulettes/my', {
      headers: { 'X-Device-Fingerprint': fingerprint }
    })
    myRoulettes.value = data.roulettes
  } catch {
    // Silently fail - user might not have joined any yet
  } finally {
    myLoading.value = false
  }
})

async function createRoulette() {
  if (!title.value.trim()) return
  creating.value = true
  createError.value = ''
  try {
    const { getPlayerName } = usePlayerName()
    const creatorName = getPlayerName()
    
    const { roulette } = await $fetch<{ roulette: { code: string } }>('/api/roulettes', {
      method: 'POST',
      body: { 
        title: title.value.trim(),
        ...(creatorName ? { creatorName } : {})
      },
      headers: { 'X-Device-Fingerprint': fingerprint }
    })
    router.push(`/roulette/${roulette.code}`)
  } catch (e: any) {
    createError.value = e?.statusMessage || 'Error al crear ruleta'
  } finally {
    creating.value = false
  }
}

async function joinRoulette() {
  if (!joinCode.value.trim()) return
  joining.value = true
  joinError.value = ''
  try {
    const code = joinCode.value.trim().toUpperCase()
    await $fetch(`/api/roulettes/${code}`)
    router.push(`/roulette/${code}`)
  } catch (e: any) {
    joinError.value = e?.statusMessage || 'Ruleta no encontrada'
  } finally {
    joining.value = false
  }
}
</script>
