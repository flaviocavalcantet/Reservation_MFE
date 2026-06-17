<script setup lang="ts">
/**
 * Friendly empty/zero-data placeholder. Reused for empty lists, no-results and
 * the dashboard's "nothing yet" states. An optional default slot renders a
 * call-to-action (e.g. a "New reservation" button) below the message.
 */
import AppIcon, { type IconName } from './AppIcon.vue'

withDefaults(
  defineProps<{
    icon?: IconName
    title: string
    description?: string
  }>(),
  { icon: 'inbox' },
)
</script>

<template>
  <div class="empty-state">
    <div class="empty-state__icon">
      <AppIcon :name="icon" size="1.6rem" />
    </div>
    <p class="empty-state__title">{{ title }}</p>
    <p v-if="description" class="empty-state__description">{{ description }}</p>
    <div v-if="$slots.default" class="empty-state__action">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: var(--space-2);
  padding: var(--space-10) var(--space-6);
}

.empty-state__icon {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  margin-bottom: var(--space-1);
  color: var(--brand-600);
  background: var(--brand-50);
  border-radius: var(--radius-full);
}

.empty-state__title {
  font-weight: 650;
  color: var(--text);
}

.empty-state__description {
  max-width: 36ch;
  color: var(--text-muted);
  font-size: 0.92rem;
}

.empty-state__action {
  margin-top: var(--space-3);
}
</style>
