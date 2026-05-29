<template>
  <v-card>
    <v-card-title>Opciones</v-card-title>
    <v-card-text>
      <v-list>
        <v-list-item v-for="o in options" :key="o.id"
          :class="o.id === highlightedOptionId ? 'bg-amber-darken-2 text-black font-weight-bold' : ''"
          :color="o.id === highlightedOptionId ? 'amber' : undefined"
        >
          <template #prepend>
            <v-icon v-if="o.id === highlightedOptionId" color="amber-darken-2" icon="mdi-trophy" />
            <v-icon v-else color="primary" icon="mdi-check-circle" />
          </template>
          <v-list-item-title>{{ o.text }}</v-list-item-title>
          <v-list-item-subtitle>por {{ o.participant.name }}</v-list-item-subtitle>
        </v-list-item>
      </v-list>
      <p v-if="!options.length" class="text-body-2 text-medium-emphasis">Aun no hay opciones.</p>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import type { Option } from '@prisma/client'

defineProps<{
  options: (Option & { participant: { name: string } })[]
  highlightedOptionId?: number | null
}>()
</script>
