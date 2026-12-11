<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 32 })
</script>

<template>
  <svg class="qa-mark-btn" :width="size" :height="size" viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="9" fill="var(--qa-primary)" />
    <circle cx="15" cy="15" r="6.2" fill="none" stroke="#fff" stroke-width="2.2" />
    <path d="M18.2 18.2 22.4 23" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" />
  </svg>
</template>
