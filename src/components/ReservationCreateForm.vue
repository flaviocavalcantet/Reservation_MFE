<script setup lang="ts">
import { computed, ref } from 'vue'
import BaseButton from './ui/BaseButton.vue'
import AppIcon from './ui/AppIcon.vue'
import type { CreateReservationRequest } from '../types/reservation'

const props = defineProps<{
  customerId: string
  loading: boolean
  error: string | null
}>()

const emit = defineEmits<{
  submit: [payload: CreateReservationRequest]
  cancel: []
}>()

const startDate = ref('')
const endDate = ref('')
const validationError = ref<string | null>(null)

/** `datetime-local` min so the picker discourages past dates (API rejects them). */
const minDateTime = computed(() => {
  const now = new Date()
  now.setSeconds(0, 0)
  // Offset to local time for the value the input expects (YYYY-MM-DDTHH:mm).
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 16)
})

// The submit stays disabled until there's a customer id (resolved from
// /api/v1/auth/me) and both dates are filled - so picking the dates visibly
// enables the button.
const canSubmit = computed(
  () => Boolean(props.customerId) && Boolean(startDate.value) && Boolean(endDate.value) && !props.loading,
)

function handleSubmit(): void {
  validationError.value = null

  if (!props.customerId || !startDate.value || !endDate.value) return

  if (new Date(endDate.value) <= new Date(startDate.value)) {
    validationError.value = 'The end date must be after the start date.'
    return
  }

  emit('submit', {
    customerId: props.customerId,
    startDate: new Date(startDate.value).toISOString(),
    endDate: new Date(endDate.value).toISOString(),
  })
}
</script>

<template>
  <form class="reservation-form" @submit.prevent="handleSubmit">
    <div class="reservation-form__fields">
      <label class="field">
        <span class="field__label">Start date</span>
        <input
          v-model="startDate"
          class="field-control"
          type="datetime-local"
          :min="minDateTime"
          required
        />
      </label>

      <label class="field">
        <span class="field__label">End date</span>
        <input
          v-model="endDate"
          class="field-control"
          type="datetime-local"
          :min="startDate || minDateTime"
          required
        />
      </label>
    </div>

    <p v-if="error || validationError" class="error" role="alert">
      <AppIcon name="alert" size="1rem" />
      {{ error ?? validationError }}
    </p>

    <div class="reservation-form__actions">
      <!--
        The submit button is intentionally first in source order so it is the
        primary control discovered by tests/keyboard; CSS `order` places it on
        the right while Cancel sits on the left.
      -->
      <BaseButton
        class="reservation-form__submit"
        type="submit"
        icon="check"
        :loading="loading"
        :disabled="!canSubmit"
      >
        Create reservation
      </BaseButton>
      <BaseButton
        class="reservation-form__cancel"
        type="button"
        variant="ghost"
        @click="emit('cancel')"
      >
        Cancel
      </BaseButton>
    </div>
  </form>
</template>

<style scoped>
.reservation-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.reservation-form__fields {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.field {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.field__label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text);
}

.error {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: var(--danger-text);
  font-size: 0.88rem;
}

.reservation-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-3);
}

.reservation-form__submit {
  order: 2;
}

.reservation-form__cancel {
  order: 1;
}
</style>
