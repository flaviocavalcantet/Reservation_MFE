<script setup lang="ts">
/**
 * Presentational card for a single reservation. Reused by the reservations list
 * and the dashboard's recent-activity panel.
 *
 * It only renders and emits intent (`confirm`/`cancel`); the parent decides what
 * those mean (e.g. opening a confirm or cancel-reason dialog). Pass `readonly`
 * to render without action buttons.
 */
import { computed } from 'vue'
import StatusBadge from '../ui/StatusBadge.vue'
import BaseButton from '../ui/BaseButton.vue'
import AppIcon from '../ui/AppIcon.vue'
import type { Reservation } from '../../types/reservation'
import { formatDateTime, nights, relativeToNow } from '../../utils/datetime'

const props = withDefaults(
  defineProps<{
    reservation: Reservation
    readonly?: boolean
  }>(),
  { readonly: false },
)

const emit = defineEmits<{ confirm: []; cancel: [] }>()

const nightCount = computed(() => nights(props.reservation.startDate, props.reservation.endDate))
const startRelative = computed(() => relativeToNow(props.reservation.startDate))
const canConfirm = computed(() => props.reservation.status === 'Created')
const canCancel = computed(() => props.reservation.status !== 'Cancelled')
</script>

<template>
  <article class="reservation-item">
    <div class="reservation-details">
      <div class="reservation-details__top">
        <StatusBadge :status="reservation.status" size="sm" />
        <span class="reservation-when">{{ startRelative }}</span>
      </div>

      <p class="reservation-range">
        <AppIcon name="calendar" size="0.95rem" />
        {{ formatDateTime(reservation.startDate) }}
        <span class="reservation-range__arrow">→</span>
        {{ formatDateTime(reservation.endDate) }}
      </p>

      <p class="reservation-meta">
        {{ nightCount }} {{ nightCount === 1 ? 'night' : 'nights' }}
        <span class="reservation-meta__sep">·</span>
        <span class="reservation-id" :title="reservation.id">#{{ reservation.id.slice(0, 8) }}</span>
      </p>
    </div>

    <div v-if="!readonly && (canConfirm || canCancel)" class="actions">
      <BaseButton
        v-if="canConfirm"
        variant="secondary"
        size="sm"
        icon="check"
        @click="emit('confirm')"
      >
        Confirm
      </BaseButton>
      <BaseButton v-if="canCancel" variant="ghost" size="sm" icon="x" @click="emit('cancel')">
        Cancel
      </BaseButton>
    </div>
  </article>
</template>

<style scoped>
.reservation-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-5);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.reservation-item:hover {
  border-color: var(--border-strong);
  box-shadow: var(--shadow-sm);
}

.reservation-details {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;
}

.reservation-details__top {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.reservation-when {
  font-size: 0.78rem;
  color: var(--text-subtle);
}

.reservation-range {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-weight: 550;
  font-size: 0.92rem;
  color: var(--text);
}

.reservation-range__arrow {
  color: var(--text-subtle);
}

.reservation-meta {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.8rem;
  color: var(--text-muted);
}

.reservation-meta__sep {
  color: var(--border-strong);
}

.reservation-id {
  font-family: ui-monospace, 'SFMono-Regular', Menlo, monospace;
  font-size: 0.74rem;
  color: var(--text-subtle);
}

.actions {
  display: flex;
  gap: var(--space-2);
  flex-shrink: 0;
}

@media (max-width: 560px) {
  .reservation-item {
    flex-direction: column;
    align-items: stretch;
  }
  .actions {
    justify-content: flex-end;
  }
}
</style>
