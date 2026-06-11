<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import AuthPanel from './components/AuthPanel.vue'
import ReservationCreateForm from './components/ReservationCreateForm.vue'
import ReservationList from './components/ReservationList.vue'
import { useAuth } from './auth/useAuth'
import { useReservations } from './composables/useReservations'
import { uuidV5 } from './utils/uuid'
import type { CreateReservationRequest } from './types/reservation'

const { isAuthenticated, isLoading: authLoading, user, currentUser, initAuth } = useAuth()
const {
  reservations,
  loading,
  error,
  fetchReservations,
  createReservation,
  confirmReservation,
  cancelReservation,
} = useReservations()

const GUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const customerId = ref('')

onMounted(() => {
  void initAuth()
})

// Pre-fill the customer id from /api/v1/auth/me once available. For the
// custom JWT scheme, userId (the "sub" claim) is already the customer's
// GUID. Auth0 user ids (e.g. "auth0|...") aren't valid GUIDs, so derive a
// stable UUID v5 from them instead - the same Auth0 user always maps to the
// same customer id. The field stays editable either way.
watch(currentUser, async (me) => {
  if (customerId.value || !me) return
  customerId.value = GUID_PATTERN.test(me.userId) ? me.userId : await uuidV5(me.userId)
})

watch(customerId, (id) => {
  if (id) void fetchReservations(id)
})

function handleCreate(payload: CreateReservationRequest): void {
  void createReservation(payload)
}

function handleConfirm(id: string): void {
  void confirmReservation(id)
}

function handleCancel(id: string): void {
  void cancelReservation(id)
}
</script>

<template>
  <main class="app">
    <header class="app-header">
      <h1>Reservation MFE</h1>
      <AuthPanel v-if="!authLoading" />
    </header>

    <section v-if="isAuthenticated" class="app-content">
      <label class="customer-id">
        Customer ID
        <input v-model="customerId" type="text" placeholder="Enter customer GUID" disabled />
      </label>

      <label v-if="user?.email" class="customer-id">
        Email
        <input :value="user.email" type="text" disabled />
      </label>

      <ReservationCreateForm
        :customer-id="customerId"
        :loading="loading"
        :error="error"
        @submit="handleCreate"
      />

      <ReservationList
        :reservations="reservations"
        :loading="loading"
        :error="error"
        @confirm="handleConfirm"
        @cancel="handleCancel"
      />
    </section>

    <p v-else-if="!authLoading">Please log in to manage reservations.</p>
  </main>
</template>
