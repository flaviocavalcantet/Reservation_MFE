<script setup lang="ts">
/**
 * Status pill for a reservation. Domain-aware: maps each ReservationStatus to a
 * semantic colour and icon. Reused by the reservation card, list and dashboard
 * so status presentation is defined in exactly one place.
 */
import { computed } from 'vue'
import AppIcon, { type IconName } from './AppIcon.vue'
import type { ReservationStatus } from '../../types/reservation'

const props = defineProps<{
  status: ReservationStatus
  size?: 'sm' | 'md'
}>()

const ICONS: Record<ReservationStatus, IconName> = {
  Created: 'clock',
  Confirmed: 'check-circle',
  Cancelled: 'ban',
}
const icon = computed(() => ICONS[props.status])
</script>

<template>
  <span class="status-badge" :class="[status.toLowerCase(), `status-badge--${size ?? 'md'}`]">
    <AppIcon :name="icon" size="1em" :stroke-width="2.2" />
    {{ status }}
  </span>
</template>

<style scoped>
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35em;
  width: fit-content;
  font-weight: 600;
  border-radius: var(--radius-full);
  border: 1px solid transparent;
  white-space: nowrap;
}

.status-badge--md {
  padding: 0.2rem 0.6rem;
  font-size: 0.8rem;
}

.status-badge--sm {
  padding: 0.12rem 0.5rem;
  font-size: 0.72rem;
}

.status-badge.created {
  background: var(--info-bg);
  color: var(--info-text);
  border-color: var(--info-border);
}

.status-badge.confirmed {
  background: var(--success-bg);
  color: var(--success-text);
  border-color: var(--success-border);
}

.status-badge.cancelled {
  background: var(--danger-bg);
  color: var(--danger-text);
  border-color: var(--danger-border);
}
</style>
