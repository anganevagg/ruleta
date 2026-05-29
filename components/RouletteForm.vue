<template>
  <form @submit.prevent="$emit('submit')">
    <div class="d-flex flex-column ga-4">
      <slot />
    </div>
  </form>
</template>

<script setup lang="ts">
defineEmits<{
  (e: 'submit'): void
}>()
</script>
