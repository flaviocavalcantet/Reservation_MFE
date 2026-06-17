<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import AppSidebar from './components/layout/AppSidebar.vue'
import AppTopbar from './components/layout/AppTopbar.vue'
import BaseButton from './components/ui/BaseButton.vue'
import ThemeToggle from './components/ui/ThemeToggle.vue'
import ToastHost from './components/ui/ToastHost.vue'
import DashboardView from './views/DashboardView.vue'
import ReservationsView from './views/ReservationsView.vue'
import LoginView from './views/LoginView.vue'
import CreateReservationDialog from './components/reservations/CreateReservationDialog.vue'
import ConfirmReservationDialog from './components/reservations/ConfirmReservationDialog.vue'
import CancelReservationDialog from './components/reservations/CancelReservationDialog.vue'
import { useAuth } from './auth/useAuth'
import { useReservations } from './composables/useReservations'
import { useToasts } from './composables/useToasts'
import { useHealth } from './composables/useHealth'
import { uuidV5 } from './utils/uuid'
import type { CreateReservationRequest, Reservation } from './types/reservation'
import type { StatusCounts, StatusFilter, ViewKey } from './types/navigation'

const { isAuthenticated, isLoading: authLoading, user, currentUser, initAuth, logout } = useAuth()
const {
  reservations,
  loading,
  error,
  fetchReservations,
  createReservation,
  confirmReservation,
  cancelReservation,
} = useReservations()
const toasts = useToasts()
const health = useHealth()

const GUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const customerId = ref('')

// ---- Shell state ----
const activeView = ref<ViewKey>('dashboard')
const statusFilter = ref<StatusFilter>('all')
const sidebarOpen = ref(false)

// ---- Dialog state ----
const showCreate = ref(false)
const confirmTarget = ref<Reservation | null>(null)
const cancelTarget = ref<Reservation | null>(null)
const creating = ref(false)
const confirming = ref(false)
const cancelling = ref(false)

onMounted(() => {
  void initAuth()
  health.start()
})

// Pre-fill the customer id from /api/v1/auth/me once available. For the custom
// JWT scheme, userId (the "sub" claim) is already the customer's GUID. Auth0
// user ids (e.g. "auth0|...") aren't valid GUIDs, so derive a stable UUID v5
// from them instead - the same Auth0 user always maps to the same customer id.
// `immediate` so an already-resolved currentUser (e.g. when this MFE is
// remounted and initAuth's one-time guard skips re-fetching) still seeds the
// customer id - otherwise the ref never "changes" and the id stays empty,
// leaving the create button permanently disabled.
watch(
  currentUser,
  async (me) => {
    if (customerId.value || !me) return
    customerId.value = GUID_PATTERN.test(me.userId) ? me.userId : await uuidV5(me.userId)
  },
  { immediate: true },
)

watch(customerId, (id) => {
  if (id) void fetchReservations(id)
})

// ---- Derived ----
const userLabel = computed(
  () => user.value?.name ?? user.value?.email ?? currentUser.value?.email ?? 'User',
)

const statusCounts = computed<StatusCounts>(() => ({
  all: reservations.value.length,
  Created: reservations.value.filter((r) => r.status === 'Created').length,
  Confirmed: reservations.value.filter((r) => r.status === 'Confirmed').length,
  Cancelled: reservations.value.filter((r) => r.status === 'Cancelled').length,
}))

const pageTitle = computed(() => (activeView.value === 'dashboard' ? 'Dashboard' : 'Reservations'))
const pageSubtitle = computed(() =>
  activeView.value === 'dashboard'
    ? 'An overview of your reservation activity'
    : 'Search, filter and manage every reservation',
)

// ---- Navigation ----
function selectView(view: ViewKey): void {
  activeView.value = view
  sidebarOpen.value = false
}

function selectStatus(status: StatusFilter): void {
  statusFilter.value = status
  activeView.value = 'reservations'
  sidebarOpen.value = false
}

function refresh(): void {
  if (customerId.value) void fetchReservations(customerId.value)
}

// ---- Mutations ----
function openCreate(): void {
  error.value = null
  showCreate.value = true
}

async function submitCreate(payload: CreateReservationRequest): Promise<void> {
  creating.value = true
  const result = await createReservation(payload)
  creating.value = false

  if (result?.success) {
    showCreate.value = false
    toasts.success('Reservation created')
  } else if (error.value) {
    toasts.error(error.value)
  }
}

function requestConfirm(id: string): void {
  error.value = null
  confirmTarget.value = reservations.value.find((r) => r.id === id) ?? null
}

async function submitConfirm(): Promise<void> {
  if (!confirmTarget.value) return
  confirming.value = true
  const result = await confirmReservation(confirmTarget.value.id)
  confirming.value = false

  if (result?.success) {
    confirmTarget.value = null
    toasts.success('Reservation confirmed')
  } else if (error.value) {
    toasts.error(error.value)
  }
}

function requestCancel(id: string): void {
  error.value = null
  cancelTarget.value = reservations.value.find((r) => r.id === id) ?? null
}

async function submitCancel(reason: string): Promise<void> {
  if (!cancelTarget.value) return
  cancelling.value = true
  const result = await cancelReservation(cancelTarget.value.id, reason || undefined)
  cancelling.value = false

  if (result?.success) {
    cancelTarget.value = null
    toasts.success('Reservation cancelled')
  } else if (error.value) {
    toasts.error(error.value)
  }
}
</script>

<template>
  <LoginView v-if="!isAuthenticated && !authLoading" />

  <div v-else-if="authLoading" class="app-splash">
    <span class="app-splash__spinner" aria-hidden="true" />
    <p>Loading your workspace…</p>
  </div>

  <div v-else class="app-shell">
    <AppSidebar
      :active-view="activeView"
      :status-filter="statusFilter"
      :counts="statusCounts"
      :user-label="userLabel"
      :api-status="health.status.value"
      :open="sidebarOpen"
      @select-view="selectView"
      @select-status="selectStatus"
      @logout="logout"
      @close="sidebarOpen = false"
    />

    <div class="app-main">
      <AppTopbar :title="pageTitle" :subtitle="pageSubtitle" @toggle-sidebar="sidebarOpen = true">
        <template #actions>
          <ThemeToggle />
          <BaseButton variant="secondary" size="sm" icon="refresh" :disabled="loading" @click="refresh">
            Refresh
          </BaseButton>
          <BaseButton size="sm" icon="plus" @click="openCreate">
            New reservation
          </BaseButton>
        </template>
      </AppTopbar>

      <main class="app-content">
        <DashboardView
          v-if="activeView === 'dashboard'"
          :reservations="reservations"
          :loading="loading"
          @new="openCreate"
          @view-all="selectView('reservations')"
        />
        <ReservationsView
          v-else
          v-model:status-filter="statusFilter"
          :reservations="reservations"
          :loading="loading"
          :error="error"
          @new="openCreate"
          @confirm="requestConfirm"
          @cancel="requestCancel"
        />
      </main>
    </div>
  </div>

  <!-- Dialogs (teleported above the shell) -->
  <CreateReservationDialog
    :open="showCreate"
    :customer-id="customerId"
    :loading="creating"
    :error="error"
    @submit="submitCreate"
    @close="showCreate = false"
  />
  <ConfirmReservationDialog
    :reservation="confirmTarget"
    :loading="confirming"
    :error="error"
    @confirm="submitConfirm"
    @close="confirmTarget = null"
  />
  <CancelReservationDialog
    :reservation="cancelTarget"
    :loading="cancelling"
    :error="error"
    @confirm="submitCancel"
    @close="cancelTarget = null"
  />

  <ToastHost />
</template>

<style scoped>
.app-shell {
  display: flex;
  min-height: 100vh;
}

.app-main {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}

.app-content {
  flex: 1;
  padding: var(--space-8);
}

.app-splash {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  min-height: 100vh;
  color: var(--text-muted);
}

.app-splash__spinner {
  width: 2rem;
  height: 2rem;
  border: 3px solid var(--brand-200);
  border-right-color: var(--brand-600);
  border-radius: 50%;
  animation: splash-spin 0.7s linear infinite;
}

@keyframes splash-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 860px) {
  .app-content {
    padding: var(--space-5);
  }
}
</style>
