<script setup lang="ts">
import type { AppLanguage } from '#shared/types'

defineProps<{
  code: AppLanguage
}>()
</script>

<template>
  <svg
    v-if="code === 'de'"
    viewBox="0 0 18 12"
    width="18"
    height="12"
    class="inline-block shrink-0 rounded-[2px]"
    aria-hidden="true"
  >
    <rect width="18" height="4" y="0" fill="#111111" />
    <rect width="18" height="4" y="4" fill="#DD0000" />
    <rect width="18" height="4" y="8" fill="#FFCE00" />
  </svg>

  <svg
    v-else-if="code === 'en'"
    viewBox="0 0 18 12"
    width="18"
    height="12"
    class="inline-block shrink-0 rounded-[2px]"
    aria-hidden="true"
  >
    <rect width="18" height="12" fill="#012169" />
    <path d="M0 0 L18 12 M18 0 L0 12" stroke="#FFFFFF" stroke-width="2.4" />
    <path d="M0 0 L18 12 M18 0 L0 12" stroke="#C8102E" stroke-width="1.2" />
    <path d="M9 0 V12 M0 6 H18" stroke="#FFFFFF" stroke-width="3.6" />
    <path d="M9 0 V12 M0 6 H18" stroke="#C8102E" stroke-width="2" />
  </svg>

  <svg
    v-else-if="code === 'es'"
    viewBox="0 0 18 12"
    width="18"
    height="12"
    class="inline-block shrink-0 rounded-[2px]"
    aria-hidden="true"
  >
    <rect width="18" height="3" y="0" fill="#AA151B" />
    <rect width="18" height="6" y="3" fill="#F1BF00" />
    <rect width="18" height="3" y="9" fill="#AA151B" />
  </svg>

  <svg
    v-else-if="code === 'fr'"
    viewBox="0 0 18 12"
    width="18"
    height="12"
    class="inline-block shrink-0 rounded-[2px]"
    aria-hidden="true"
  >
    <rect width="6" height="12" x="0" fill="#002395" />
    <rect width="6" height="12" x="6" fill="#FFFFFF" />
    <rect width="6" height="12" x="12" fill="#ED2939" />
  </svg>

  <svg
    v-else
    viewBox="0 0 18 12"
    width="18"
    height="12"
    class="inline-block shrink-0 rounded-[2px]"
    aria-hidden="true"
  >
    <rect width="7" height="12" x="0" fill="#006600" />
    <rect width="11" height="12" x="7" fill="#FF0000" />
    <circle cx="7" cy="6" r="2.2" fill="#FFFF00" />
    <circle cx="7" cy="6" r="1.3" fill="#FFFFFF" stroke="#FF0000" stroke-width="0.4" />
  </svg>
</template>
