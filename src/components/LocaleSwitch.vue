<script setup lang="ts">
import { computed } from 'vue'
import { copies, localeChoices } from '@/core/i18n'
import { usePreferenceStore } from '@/stores/preference'

const preference = usePreferenceStore()
const copy = computed(() => copies[preference.locale])

function choose(id: (typeof localeChoices)[number]['id']) {
  preference.locale = id
}
</script>

<template>
  <div class="qa-locale" role="group" :aria-label="copy.locale.label">
    <button
      v-for="item in localeChoices"
      :key="item.id"
      type="button"
      :class="{ active: preference.locale === item.id }"
      :aria-pressed="preference.locale === item.id"
      :title="item.label"
      @click="choose(item.id)"
    >
      {{ item.short }}
    </button>
  </div>
</template>
