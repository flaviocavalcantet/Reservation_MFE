<script setup lang="ts">
/**
 * Presentational list of reservation cards with loading / error / empty states.
 * Emits intent up to the parent (`confirm`, `cancel`, `new`); the parent owns
 * the actual mutations and any confirmation dialogs.
 */
import ReservationCard from './reservations/ReservationCard.vue'
import EmptyState from './ui/EmptyState.vue'
import BaseButton from './ui/BaseButton.vue'
import type { Reservation } from '../types/reservation'

defineProps<{
  reservations: Reservation[]
  loading: boolean
  error: string | null
}>()

const emit = defineEmits<{
  confirm: [id: string]
  cancel: [id: string]
  new: []
}>()
</script>

<template>
  <section class="reservation-list">
    <div v-if="loading" data-testid="loading" class="reservation-list__status">
      <span class="reservation-list__spinner" aria-hidden="true" />
      Loading reservations…
    </div>

    <p v-else-if="error" class="error reservation-list__status" role="alert">{{ error }}</p>

    <EmptyState
      v-else-if="reservations.length === 0"
      icon="calendar"
      title="No reservations found."
      description="Create your first reservation to see it listed here."
    >
      <BaseButton icon="plus" @click="emit('new')">New reservation</BaseButton>
    </EmptyState>

    <div v-else class="reservation-list__items">
      <ReservationCard
        v-for="reservation in reservations"
        :key="reservation.id"
        :reservation="reservation"
        @confirm="emit('confirm', reservation.id)"
        @cancel="emit('cancel', reservation.id)"
      />
    </div>
  </section>
</template>

<style scoped>
.reservation-list__items {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.reservation-list__status {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-5);
  color: var(--text-muted);
  font-size: 0.92rem;
}

.error {
  color: var(--danger-text);
}

.reservation-list__spinner {
  width: 1.1em;
  height: 1.1em;
  border: 2px solid var(--brand-200);
  border-right-color: var(--brand-600);
  border-radius: 50%;
  animation: list-spin 0.7s linear infinite;
}

@keyframes list-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
