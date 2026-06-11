<script setup lang="ts">
import { ref } from 'vue'
import type { CreateReservationRequest } from '../types/reservation'

const props = defineProps<{
  customerId: string
  loading: boolean
  error: string | null
}>()

const emit = defineEmits<{
  submit: [payload: CreateReservationRequest]
}>()

const startDate = ref('')
const endDate = ref('')

function handleSubmit(): void {
  if (!props.customerId || !startDate.value || !endDate.value) return

  emit('submit', {
    customerId: props.customerId,
    startDate: new Date(startDate.value).toISOString(),
    endDate: new Date(endDate.value).toISOString(),
  })
}
</script>

<template>
  <form class="reservation-form" @submit.prevent="handleSubmit">
    <h2>New Reservation</h2>

    <label>
      Start date
      <input v-model="startDate" type="datetime-local" required />
    </label>

    <label>
      End date
      <input v-model="endDate" type="datetime-local" required />
    </label>

    <button type="submit" :disabled="loading || !customerId">Create reservation</button>

    <p v-if="error" class="error" role="alert">{{ error }}</p>
  </form>
</template>
