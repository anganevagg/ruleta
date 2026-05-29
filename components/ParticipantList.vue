<template>
  <v-card>
    <v-card-title>Participantes</v-card-title>
    <v-card-text>
      <v-list>
        <v-list-item v-for="p in participants" :key="p.id">
          <template #prepend>
            <v-icon color="primary" icon="mdi-account-circle" size="small" />
          </template>
          <v-list-item-title>{{ p.name }}</v-list-item-title>
        </v-list-item>
      </v-list>
      <p v-if="!participants.length" class="text-body-2 text-medium-emphasis">Aun no hay participantes.</p>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import type { Participant } from '@prisma/client'

defineProps<{
  participants: Participant[]
}>()
</script>
