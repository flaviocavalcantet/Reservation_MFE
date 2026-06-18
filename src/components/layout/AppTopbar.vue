<script setup lang="ts">
/**
 * Top bar for the main content area: a mobile sidebar toggle, the current page
 * title/subtitle and a slot for page-level actions (e.g. "New reservation").
 */
import AppIcon from '../ui/AppIcon.vue'

defineProps<{
  title: string
  subtitle?: string
}>()

const emit = defineEmits<{ 'toggle-sidebar': [] }>()
</script>

<template>
  <header class="topbar">
    <button class="topbar__menu" type="button" aria-label="Open menu" @click="emit('toggle-sidebar')">
      <AppIcon name="menu" size="1.25rem" />
    </button>

    <div class="topbar__heading">
      <h1 class="topbar__title">{{ title }}</h1>
      <p v-if="subtitle" class="topbar__subtitle">{{ subtitle }}</p>
    </div>

    <div class="topbar__actions">
      <slot name="actions" />
    </div>
  </header>
</template>

<style scoped>
.topbar {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-5) var(--space-8);
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.topbar__menu {
  display: none;
  place-items: center;
  width: 40px;
  height: 40px;
  color: var(--text-muted);
  background: transparent;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  cursor: pointer;
}

.topbar__heading {
  min-width: 0;
}

.topbar__title {
  font-size: 1.3rem;
}

.topbar__subtitle {
  margin-top: 2px;
  font-size: 0.88rem;
  color: var(--text-muted);
}

.topbar__actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-left: auto;
}

@media (max-width: 860px) {
  .topbar {
    padding: var(--space-4) var(--space-5);
  }
  .topbar__menu {
    display: grid;
  }
}
</style>
