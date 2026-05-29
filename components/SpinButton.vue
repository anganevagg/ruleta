<template>
  <v-card>
    <v-card-title>Girar</v-card-title>
    <v-card-text>
      <p class="text-body-2 text-medium-emphasis mb-4">Opciones activas: {{ options.length }}</p>
      <v-btn @click="$emit('spin')" :disabled="disabled || options.length < 2" color="error" block>
        <span v-if="disabled">Girando...</span>
        <span v-else-if="options.length < 2">Minimo 2 opciones</span>
        <span v-else>Girar Ruleta</span>
      </v-btn>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import type { Option } from '@prisma/client'

defineProps<{
  options: Option[]
  disabled: boolean
}>()

defineEmits<{
  (e: 'spin'): void
}>()
</script>
