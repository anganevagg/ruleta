<template>
  <v-card v-if="spins.length">
    <v-card-title>Resultados</v-card-title>
    <v-card-text>
      <v-list>
        <v-list-item v-for="s in spins" :key="s.id">
          <v-list-item-title>
            <span class="font-weight-medium">Ganador:</span> {{ s.winnerOption.text }}
          </v-list-item-title>
          <v-list-item-subtitle>{{ formatDate(s.createdAt) }}</v-list-item-subtitle>
        </v-list-item>
      </v-list>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import type { Spin } from '@prisma/client'

defineProps<{
  spins: (Spin & { winnerOption: { text: string } })[]
}>()

function formatDate(date: string) {
  return new Date(date).toLocaleTimeString()
}
</script>
