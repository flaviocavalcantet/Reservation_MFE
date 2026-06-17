<script setup lang="ts">
/**
 * Icon button that toggles light/dark mode. Built on BaseButton so it inherits
 * the standard control styling, and reused in the top bar and the login screen.
 */
import BaseButton from './BaseButton.vue'
import { useTheme } from '../../composables/useTheme'

const { isDark, toggle } = useTheme()
</script>

<template>
  <BaseButton
    variant="secondary"
    size="sm"
    :icon="isDark ? 'sun' : 'moon'"
    :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
    :title="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
    @click="toggle"
  />
</template>
