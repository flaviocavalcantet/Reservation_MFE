<script setup lang="ts">
/**
 * Confirmation dialog shown before transitioning a reservation from Created to
 * Confirmed (`POST /reservations/{id}/confirm`). Keeps the irreversible-ish
 * action behind an explicit step.
 */
import BaseModal from '../ui/BaseModal.vue'
import BaseButton from '../ui/BaseButton.vue'
import type { Reservation } from '../../types/reservation'
import { formatDateTime, nights } from '../../utils/datetime'

const props = defineProps<{
  reservation: Reservation | null
  loading: boolean
  error: string | null
}>()

const emit = defineEmits<{
  confirm: []
  close: []
}>()
</script>

<template>
  <BaseModal
    :open="reservation !== null"
    title="Confirm reservation"
    :persistent="loading"
    @close="emit('close')"
  >
    <template v-if="reservation">
      <p class="confirm-text">You're about to confirm this reservation:</p>
      <dl class="confirm-details">
        <div>
          <dt>From</dt>
          <dd>{{ formatDateTime(reservation.startDate) }}</dd>
        </div>
        <div>
          <dt>To</dt>
          <dd>{{ formatDateTime(reservation.endDate) }}</dd>
        </div>
        <div>
          <dt>Duration</dt>
          <dd>{{ nights(reservation.startDate, reservation.endDate) }} night(s)</dd>
        </div>
      </dl>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
    </template>

    <template #footer>
      <BaseButton variant="ghost" :disabled="loading" @click="emit('close')">Not now</BaseButton>
      <BaseButton icon="check" :loading="loading" @click="emit('confirm')">
        Confirm reservation
      </BaseButton>
    </template>
  </BaseModal>
</template>

<style scoped>
.confirm-text {
  margin-bottom: var(--space-4);
  color: var(--text);
}

.confirm-details {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  margin: 0;
  padding: var(--space-4);
  background: var(--surface-muted);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}

.confirm-details > div {
  display: flex;
  justify-content: space-between;
  gap: var(--space-4);
}

.confirm-details dt {
  color: var(--text-muted);
  font-size: 0.88rem;
}

.confirm-details dd {
  margin: 0;
  font-weight: 550;
  font-size: 0.9rem;
}

.error {
  margin-top: var(--space-3);
  color: var(--danger-text);
  font-size: 0.88rem;
}
</style>
