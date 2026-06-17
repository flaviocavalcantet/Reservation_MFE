<script setup lang="ts">
/**
 * Modal wrapper around the reservation create form. Keeps the self-contained
 * form (which owns its own submit/cancel buttons) inside a consistent dialog.
 *
 * Surfaces the customer the reservation will be created for. The customer id is
 * resolved from `GET /api/v1/auth/me` after sign-in; until it's available the
 * form's submit button stays disabled, so we explain that here rather than
 * leaving a silently-disabled button.
 */
import BaseModal from '../ui/BaseModal.vue'
import AppIcon from '../ui/AppIcon.vue'
import ReservationCreateForm from '../ReservationCreateForm.vue'
import type { CreateReservationRequest } from '../../types/reservation'

defineProps<{
  open: boolean
  customerId: string
  loading: boolean
  error: string | null
}>()

const emit = defineEmits<{
  submit: [payload: CreateReservationRequest]
  close: []
}>()
</script>

<template>
  <BaseModal :open="open" title="New reservation" size="md" :persistent="loading" @close="emit('close')">
    <p class="create-intro">Pick the start and end of the reservation period.</p>

    <div v-if="customerId" class="customer-chip">
      <AppIcon name="user" size="1rem" />
      <span>Booking for customer</span>
      <code :title="customerId">#{{ customerId.slice(0, 8) }}</code>
    </div>

    <div v-else class="customer-warning" role="status">
      <AppIcon name="info" size="1.1rem" />
      <span>
        Resolving your customer profile from <code>/api/v1/auth/me</code>. The form enables
        automatically once it's ready — if it doesn't, check that you're signed in and the API is
        reachable.
      </span>
    </div>

    <ReservationCreateForm
      :customer-id="customerId"
      :loading="loading"
      :error="error"
      @submit="emit('submit', $event)"
      @cancel="emit('close')"
    />
  </BaseModal>
</template>

<style scoped>
.create-intro {
  margin-bottom: var(--space-4);
  color: var(--text-muted);
  font-size: 0.92rem;
}

.customer-chip {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-5);
  padding: var(--space-2) var(--space-3);
  font-size: 0.85rem;
  color: var(--text-muted);
  background: var(--surface-muted);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  width: fit-content;
}

.customer-chip code {
  font-family: ui-monospace, 'SFMono-Regular', Menlo, monospace;
  font-size: 0.8rem;
  color: var(--text);
}

.customer-warning {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  margin-bottom: var(--space-5);
  padding: var(--space-3) var(--space-4);
  font-size: 0.85rem;
  color: var(--warning-text);
  background: var(--warning-bg);
  border: 1px solid var(--warning-border);
  border-radius: var(--radius-md);
}

.customer-warning code {
  font-family: ui-monospace, 'SFMono-Regular', Menlo, monospace;
  font-size: 0.8rem;
}
</style>
