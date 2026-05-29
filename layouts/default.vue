<template>
  <v-app>
    <v-app-bar color="surface" elevation="2">
      <v-container class="d-flex align-center justify-space-between">
        <NuxtLink to="/" class="text-h6 font-weight-bold" style="text-decoration: none; color: #6366f1;">
          <v-icon icon="mdi-creation" color="primary" class="mr-2" />
          Ruleta
        </NuxtLink>
        <div class="d-flex ga-4">
          <NuxtLink to="/history" class="text-body-2" style="text-decoration: none; color: #94a3b8;">
            <v-icon icon="mdi-history" size="small" class="mr-1" />
            Historial
          </NuxtLink>
        </div>
      </v-container>
    </v-app-bar>
    <v-main class="bg-background">
      <slot />
    </v-main>
  </v-app>
</template>
