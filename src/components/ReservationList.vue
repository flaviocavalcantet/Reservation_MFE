<script setup lang="ts">
import type { Reservation } from '../types/reservation'

defineProps<{
  reservations: Reservation[]
  loading: boolean
  error: string | null
}>()

const emit = defineEmits<{
  confirm: [id: string]
  cancel: [id: string]
}>()

function formatDate(value: string): string {
  return new Date(value).toLocaleString()
}
</script>

<template>
  <section class="reservation-list">
    <h2>Reservations</h2>

    <p v-if="loading" data-testid="loading">Loading reservations…</p>
    <p v-else-if="error" class="error" role="alert">{{ error }}</p>
    <p v-else-if="reservations.length === 0">No reservations found.</p>

    <ul v-else>
      <li v-for="reservation in reservations" :key="reservation.id" class="reservation-item">
        <div class="reservation-details">
          <strong class="status" :class="reservation.status.toLowerCase()">{{ reservation.status }}</strong>
          <span>{{ formatDate(reservation.startDate) }} &rarr; {{ formatDate(reservation.endDate) }}</span>
        </div>
        <div class="actions">
          <button
            v-if="reservation.status === 'Created'"
            type="button"
            @click="emit('confirm', reservation.id)"
          >
            Confirm
          </button>
          <button
            v-if="reservation.status !== 'Cancelled'"
            type="button"
            @click="emit('cancel', reservation.id)"
          >
            Cancel
          </button>
        </div>
      </li>
    </ul>
  </section>
</template>
