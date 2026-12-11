<script setup lang="ts">
import { useId } from 'vue'

withDefaults(defineProps<{ size?: number }>(), { size: 32 })
const gradient = useId()
const qadminSymbol = `${import.meta.env.BASE_URL}favicon.svg#qadmin-symbol`
</script>

<template>
  <svg class="qa-mark-btn" :width="size" :height="size" viewBox="0 0 48 48" aria-hidden="true">
    <defs>
      <linearGradient :id="gradient" x2="1" y2="1">
        <stop stop-color="color-mix(in srgb, var(--qa-primary) 75%, #fff)" />
        <stop offset="1" stop-color="var(--qa-primary)" />
      </linearGradient>
    </defs>
    <rect x="1" y="1" width="46" height="46" rx="13" :fill="`url(#${gradient})`" />
    <use :href="qadminSymbol" />
  </svg>
</template>
