<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ points: { date: string; value: number }[] }>()
const shape = computed(() => {
  const values = props.points.map((point) => point.value)
  if (values.length === 0) return { line: '', area: '' }
  const max = Math.max(...values, 1)
  const min = Math.min(...values, 0)
  const width = 640
  const height = 168
  const coords = values.map((value, index) => {
    const x = 8 + (index * (width - 16)) / Math.max(values.length - 1, 1)
    const y = 12 + (1 - (value - min) / (max - min || 1)) * (height - 24)
    return [x, y] as const
  })
  const line = coords.map((coord, index) => `${index ? 'L' : 'M'}${coord[0].toFixed(1)} ${coord[1].toFixed(1)}`).join(' ')
  const first = coords[0]
  const last = coords[coords.length - 1]
  const area = first && last ? `${line} L${last[0].toFixed(1)} ${height} L${first[0].toFixed(1)} ${height} Z` : ''
  return { line, area }
})
const labels = computed(() => {
  if (props.points.length === 0) return []
  const mid = props.points[Math.floor((props.points.length - 1) / 2)]
  return [props.points[0], mid, props.points[props.points.length - 1]].filter((item): item is { date: string; value: number } => Boolean(item))
})
</script>

<template>
  <div>
    <svg viewBox="0 0 640 168" width="100%" height="168" role="img" aria-label="访问趋势">
      <path :d="shape.area" fill="var(--qa-primary)" opacity="0.18" />
      <path :d="shape.line" fill="none" stroke="var(--qa-primary)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" />
    </svg>
    <div style="display: flex; justify-content: space-between; color: var(--qa-muted); font-size: 12px;">
      <span v-for="item in labels" :key="item.date">{{ item.date.slice(5) }}</span>
    </div>
  </div>
</template>
