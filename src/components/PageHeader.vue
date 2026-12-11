<script setup lang="ts">
defineProps<{ title: string; description?: string }>()
</script>

<template>
  <header class="qa-page-head">
    <div>
      <h1>{{ title }}</h1>
      <p v-if="description">{{ description }}</p>
    </div>
    <div class="qa-page-actions">
      <slot name="actions" />
    </div>
  </header>
</template>
