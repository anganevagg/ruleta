<template>
  <v-card class="mb-6">
    <v-card-title class="text-h5 bg-primary pa-4">
      <v-icon icon="mdi-account-plus" class="mr-2" />
      Unirse a la Ruleta
    </v-card-title>
    
    <v-card-text class="pa-6">
      <!-- Paso 1: Bienvenida -->
      <div v-if="step === 1">
        <div class="text-center mb-6">
          <v-icon icon="mdi-party-popper" size="64" color="primary" class="mb-4" />
          <h2 class="text-h4 font-weight-bold mb-2">¡Bienvenido!</h2>
          <p class="text-body-1 text-medium-emphasis">
            Estás a punto de unirte a <strong>{{ rouletteTitle }}</strong>
          </p>
        </div>
        
        <v-card variant="outlined" class="mb-4 pa-4">
          <div class="d-flex align-center mb-2">
            <v-icon icon="mdi-information" color="info" class="mr-2" />
            <span class="font-weight-bold">¿Qué puedes hacer?</span>
          </div>
          <v-list density="compact">
            <v-list-item prepend-icon="mdi-check-circle" color="success">
              <v-list-item-title>Agregar opciones para la ruleta</v-list-item-title>
            </v-list-item>
            <v-list-item prepend-icon="mdi-check-circle" color="success">
              <v-list-item-title>Ver opciones de otros participantes</v-list-item-title>
            </v-list-item>
            <v-list-item prepend-icon="mdi-check-circle" color="success">
              <v-list-item-title>Girar la ruleta para decidir</v-list-item-title>
            </v-list-item>
            <v-list-item prepend-icon="mdi-check-circle" color="success">
              <v-list-item-title>Seleccionar opciones ganadoras</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-card>
        
        <div class="text-center">
          <v-btn color="primary" size="large" @click="step = 2">
            Comenzar
            <v-icon icon="mdi-arrow-right" end />
          </v-btn>
        </div>
      </div>
      
      <!-- Paso 2: Ingresar nombre -->
      <div v-if="step === 2">
        <div class="text-center mb-6">
          <v-icon icon="mdi-account-circle" size="64" color="primary" class="mb-4" />
          <h2 class="text-h4 font-weight-bold mb-2">
            {{ getPlayerName() ? `¡Hola de nuevo, ${getPlayerName()}!` : '¿Cómo te llamas?' }}
          </h2>
          <p class="text-body-1 text-medium-emphasis">
            Tu nombre será visible para todos los participantes
          </p>
        </div>
        
        <v-form ref="form" @submit.prevent="goToStep3">
          <v-text-field
            v-model="joinName"
            label="Tu nombre"
            placeholder="Ej: Juan, María, Pedro..."
            required
            maxlength="100"
            :rules="[v => !!v || 'El nombre es obligatorio']"
            prepend-inner-icon="mdi-account"
            class="mb-4"
          />
          
          <v-alert type="info" variant="tonal" class="mb-4">
            <v-icon icon="mdi-fingerprint" class="mr-2" />
            Tu dispositivo será identificado para evitar registros duplicados
          </v-alert>
          
          <div class="d-flex justify-space-between">
            <v-btn variant="text" @click="step = 1">
              <v-icon icon="mdi-arrow-left" start />
              Atrás
            </v-btn>
            <v-btn color="primary" type="submit" :disabled="!joinName.trim()">
              Continuar
              <v-icon icon="mdi-arrow-right" end />
            </v-btn>
          </div>
        </v-form>
      </div>
      
      <!-- Paso 3: Confirmación -->
      <div v-if="step === 3">
        <div class="text-center mb-6">
          <v-icon icon="mdi-check-circle" size="64" color="success" class="mb-4" />
          <h2 class="text-h4 font-weight-bold mb-2">¡Todo listo!</h2>
          <p class="text-body-1 text-medium-emphasis">
            Revisa tu información antes de unirte
          </p>
        </div>
        
        <v-card variant="outlined" class="mb-4">
          <v-list>
            <v-list-item>
              <template v-slot:prepend>
                <v-icon icon="mdi-account" color="primary" />
              </template>
              <v-list-item-title>Nombre</v-list-item-title>
              <v-list-item-subtitle>{{ joinName }}</v-list-item-subtitle>
            </v-list-item>
            <v-divider />
            <v-list-item>
              <template v-slot:prepend>
                <v-icon icon="mdi-dice-multiple" color="primary" />
              </template>
              <v-list-item-title>Ruleta</v-list-item-title>
              <v-list-item-subtitle>{{ rouletteTitle }}</v-list-item-subtitle>
            </v-list-item>
            <v-divider />
            <v-list-item>
              <template v-slot:prepend>
                <v-icon icon="mdi-fingerprint" color="primary" />
              </template>
              <v-list-item-title>Dispositivo</v-list-item-title>
              <v-list-item-subtitle>Registrado automáticamente</v-list-item-subtitle>
            </v-list-item>
          </v-list>
        </v-card>
        
        <v-alert v-if="joinError" type="error" class="mb-4">{{ joinError }}</v-alert>
        
        <div class="d-flex justify-space-between">
          <v-btn variant="text" @click="step = 2">
            <v-icon icon="mdi-arrow-left" start />
            Atrás
          </v-btn>
          <v-btn color="success" size="large" :loading="joining" @click="submitJoin">
            <v-icon icon="mdi-account-plus" start />
            {{ joining ? 'Uniendo...' : 'Unirse a la Ruleta' }}
          </v-btn>
        </div>
      </div>
    </v-card-text>
    
    <!-- Indicador de pasos -->
    <v-card-actions class="justify-center pa-4">
      <v-chip
        v-for="s in 3"
        :key="s"
        :color="s === step ? 'primary' : 'grey-darken-2'"
        :variant="s === step ? 'flat' : 'flat'"
        size="small"
        class="mx-1"
      >
        <v-icon :icon="s === 3 ? 'mdi-check' : 'mdi-numeric-' + s" size="small" />
      </v-chip>
    </v-card-actions>
  </v-card>
</template>

<script setup lang="ts">
interface Props {
  rouletteTitle: string
  joining: boolean
  joinError: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  join: [name: string]
}>()

const step = ref(1)
const { getPlayerName, setPlayerName } = usePlayerName()
const joinName = ref(getPlayerName() || '')
const form = ref<any>(null)

function goToStep3() {
  if (joinName.value.trim()) {
    step.value = 3
  }
}

async function submitJoin() {
  const name = joinName.value.trim()
  if (!name) return
  setPlayerName(name)
  emit('join', name)
}

// Reset when joining completes successfully
watch(() => props.joining, (newVal, oldVal) => {
  if (oldVal && !newVal && !props.joinError) {
    // Join completed successfully, parent will hide this wizard
  }
})
</script>
