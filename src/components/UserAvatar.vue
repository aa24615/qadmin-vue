<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ name: string; size?: number }>(), { size: 32 })
const palette = ['#1F7A66', '#0F6E8C', '#C46A3A', '#7A4E78', '#3E6B4F', '#8A5A44']
const color = computed(() => palette[(props.name.codePointAt(0) ?? 0) % palette.length])
</script>

<template>
  <span class="qa-avatar" :style="{ background: color, width: `${size}px`, height: `${size}px` }">{{ name.slice(0, 1) }}</span>
</template>
