<script setup lang="ts">
/**
 * Cancellation dialog. Collects an optional reason and surfaces it to the API's
 * `POST /reservations/{id}/cancel` endpoint (which records a cancellation
 * reason for the audit trail). Confirmed reservations that have already started
 * cannot be cancelled - the parent reflects any such server error via `error`.
 */
import { ref, watch } from 'vue'
import BaseModal from '../ui/BaseModal.vue'
import BaseButton from '../ui/BaseButton.vue'
import StatusBadge from '../ui/StatusBadge.vue'
import type { Reservation } from '../../types/reservation'
import { formatDateTime } from '../../utils/datetime'

const props = defineProps<{
  reservation: Reservation | null
  loading: boolean
  error: string | null
}>()

const emit = defineEmits<{
  confirm: [reason: string]
  close: []
}>()

const reason = ref('')

// Reset the field whenever a different reservation is targeted.
watch(
  () => props.reservation?.id,
  () => {
    reason.value = ''
  },
)
</script>

<template>
  <BaseModal
    :open="reservation !== null"
    title="Cancel reservation"
    :persistent="loading"
    @close="emit('close')"
  >
    <template v-if="reservation">
      <div class="cancel-summary">
        <StatusBadge :status="reservation.status" size="sm" />
        <span>{{ formatDateTime(reservation.startDate) }} → {{ formatDateTime(reservation.endDate) }}</span>
      </div>

      <p class="cancel-prompt">
        This will cancel the reservation. You can optionally record a reason.
      </p>

      <label class="field">
        <span class="field__label">Reason <span class="field__optional">(optional)</span></span>
        <textarea
          v-model="reason"
          class="field-control"
          rows="3"
          placeholder="e.g. Guest requested cancellation"
        />
      </label>

      <p v-if="error" class="error" role="alert">{{ error }}</p>
    </template>

    <template #footer>
      <BaseButton variant="ghost" :disabled="loading" @click="emit('close')">Keep it</BaseButton>
      <BaseButton variant="danger" icon="ban" :loading="loading" @click="emit('confirm', reason.trim())">
        Cancel reservation
      </BaseButton>
    </template>
  </BaseModal>
</template>

<style scoped>
.cancel-summary {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-wrap: wrap;
  padding: var(--space-3) var(--space-4);
  background: var(--surface-muted);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  font-size: 0.88rem;
  color: var(--text-muted);
}

.cancel-prompt {
  margin: var(--space-4) 0;
  color: var(--text);
  font-size: 0.92rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.field__label {
  font-size: 0.85rem;
  font-weight: 600;
}

.field__optional {
  font-weight: 400;
  color: var(--text-subtle);
}

textarea.field-control {
  resize: vertical;
  min-height: 72px;
  font-family: inherit;
}

.error {
  margin-top: var(--space-3);
  color: var(--danger-text);
  font-size: 0.88rem;
}
</style>
