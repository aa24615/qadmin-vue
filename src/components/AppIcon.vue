<script setup lang="ts">
import { NIcon } from 'naive-ui'
import { computed } from 'vue'
import { iconMap, type IconName } from '@/core/icons'

const props = withDefaults(defineProps<{ name: IconName; size?: number }>(), { size: 18 })
const icon = computed(() => iconMap[props.name])
</script>

<template>
  <n-icon :size="size"><component :is="icon" /></n-icon>
</template>
