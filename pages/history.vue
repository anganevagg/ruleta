<template>
  <v-container>
    <div class="d-flex align-center mb-6">
      <v-icon icon="mdi-history" size="32" color="primary" class="mr-3" />
      <h1 class="text-h4 font-weight-bold">Historial</h1>
    </div>
    
    <v-card color="surface" elevation="4">
      <v-card-text>
        <div v-if="loading" class="text-center py-8">
          <v-progress-circular indeterminate color="primary" />
          <p class="mt-2 text-medium-emphasis">Cargando...</p>
        </div>
        
        <div v-else-if="!roulettes.length" class="text-center py-8">
          <v-icon icon="mdi-clipboard-text-off" size="48" color="medium-emphasis" class="mb-2" />
          <p class="text-medium-emphasis">No hay ruletas cerradas.</p>
        </div>
        
        <v-list v-else lines="two" color="surface">
          <v-list-item
            v-for="r in roulettes"
            :key="r.id"
            :to="`/roulette/${r.code}`"
            class="mb-2 rounded-lg"
            color="surface"
          >
            <template #prepend>
              <v-avatar color="primary" variant="tonal">
                <v-icon icon="mdi-dice-multiple" />
              </v-avatar>
            </template>
            
            <v-list-item-title class="font-weight-bold">{{ r.title }}</v-list-item-title>
            <v-list-item-subtitle>
              Código: <span class="font-weight-medium">{{ r.code }}</span> — {{ formatDate(r.createdAt) }}
            </v-list-item-subtitle>
            
            <template #append>
              <div class="text-right">
                <v-chip size="small" color="primary" variant="tonal" class="mb-1">
                  <v-icon icon="mdi-account-group" size="x-small" start />
                  {{ r._count.participants }}
                </v-chip>
                <br />
                <v-chip size="small" color="secondary" variant="tonal">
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
const roulettes = ref<any[]>([])
const loading = ref(false)

onMounted(async () => {
  loading.value = true
  try {
    const data = await $fetch<{ roulettes: any[] }>('/api/roulettes')
    roulettes.value = data.roulettes.filter(r => r.status === 'closed')
  } finally {
    loading.value = false
  }
})

function formatDate(date: string) {
  return new Date(date).toLocaleDateString()
}
</script>
