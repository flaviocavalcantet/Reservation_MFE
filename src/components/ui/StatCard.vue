<script setup lang="ts">
/**
 * Compact metric card for the dashboard. Reused for every KPI (total, pending,
 * confirmed, cancelled, ...) with a tone that tints the icon chip.
 */
import AppIcon, { type IconName } from './AppIcon.vue'

withDefaults(
  defineProps<{
    label: string
    value: number | string
    icon: IconName
    tone?: 'brand' | 'info' | 'success' | 'danger' | 'neutral'
    hint?: string
  }>(),
  { tone: 'brand' },
)
</script>

<template>
  <div class="stat-card">
    <div class="stat-card__icon" :class="`tone-${tone}`">
      <AppIcon :name="icon" size="1.25rem" />
    </div>
    <div class="stat-card__body">
      <p class="stat-card__value">{{ value }}</p>
      <p class="stat-card__label">{{ label }}</p>
      <p v-if="hint" class="stat-card__hint">{{ hint }}</p>
    </div>
  </div>
</template>

<style scoped>
.stat-card {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-5);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

.stat-card__icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  flex-shrink: 0;
}

.tone-brand {
  background: var(--brand-50);
  color: var(--brand-600);
}
.tone-info {
  background: var(--info-bg);
  color: var(--info-text);
}
.tone-success {
  background: var(--success-bg);
  color: var(--success-text);
}
.tone-danger {
  background: var(--danger-bg);
  color: var(--danger-text);
}
.tone-neutral {
  background: var(--surface-sunken);
  color: var(--text-muted);
}

.stat-card__value {
  font-size: 1.7rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.1;
}

.stat-card__label {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.stat-card__hint {
  margin-top: 2px;
  font-size: 0.78rem;
  color: var(--text-subtle);
}
</style>
