<script setup lang="ts">
/**
 * Dashboard: at-a-glance KPIs and upcoming reservations, all derived from the
 * customer's reservation list (no extra endpoints needed). Read-only - actions
 * happen on the Reservations view.
 */
import { computed } from 'vue'
import StatCard from '../components/ui/StatCard.vue'
import ReservationCard from '../components/reservations/ReservationCard.vue'
import EmptyState from '../components/ui/EmptyState.vue'
import BaseButton from '../components/ui/BaseButton.vue'
import AppIcon from '../components/ui/AppIcon.vue'
import type { Reservation } from '../types/reservation'

const props = defineProps<{
  reservations: Reservation[]
  loading: boolean
}>()

const emit = defineEmits<{ new: []; 'view-all': [] }>()

const counts = computed(() => ({
  total: props.reservations.length,
  pending: props.reservations.filter((r) => r.status === 'Created').length,
  confirmed: props.reservations.filter((r) => r.status === 'Confirmed').length,
  cancelled: props.reservations.filter((r) => r.status === 'Cancelled').length,
}))

const upcoming = computed(() => {
  const now = Date.now()
  return props.reservations
    .filter((r) => r.status !== 'Cancelled' && new Date(r.startDate).getTime() >= now)
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
    .slice(0, 4)
})

const hasAny = computed(() => props.reservations.length > 0)
</script>

<template>
  <div class="dashboard">
    <section class="stat-grid">
      <StatCard label="Total reservations" :value="counts.total" icon="calendar" tone="brand" />
      <StatCard label="Pending confirmation" :value="counts.pending" icon="clock" tone="info" />
      <StatCard label="Confirmed" :value="counts.confirmed" icon="check-circle" tone="success" />
      <StatCard label="Cancelled" :value="counts.cancelled" icon="ban" tone="danger" />
    </section>

    <section class="panel">
      <header class="panel__header">
        <div>
          <h2 class="panel__title">Upcoming reservations</h2>
          <p class="panel__subtitle">Confirmed and pending stays starting soon</p>
        </div>
        <BaseButton v-if="hasAny" variant="ghost" size="sm" @click="emit('view-all')">
          View all
          <AppIcon name="chevron-right" size="1rem" />
        </BaseButton>
      </header>

      <div v-if="loading && !hasAny" class="panel__placeholder">Loading…</div>

      <EmptyState
        v-else-if="!hasAny"
        icon="calendar"
        title="No reservations yet"
        description="Create your first reservation to start tracking stays."
      >
        <BaseButton icon="plus" @click="emit('new')">New reservation</BaseButton>
      </EmptyState>

      <EmptyState
        v-else-if="upcoming.length === 0"
        icon="clock"
        title="Nothing upcoming"
        description="There are no future reservations on the calendar right now."
      />

      <div v-else class="panel__list">
        <ReservationCard
          v-for="reservation in upcoming"
          :key="reservation.id"
          :reservation="reservation"
          readonly
        />
      </div>
    </section>
  </div>
</template>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-4);
}

.panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

.panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-5) var(--space-5) var(--space-4);
  border-bottom: 1px solid var(--border);
}

.panel__title {
  font-size: 1.05rem;
}

.panel__subtitle {
  margin-top: 2px;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.panel__list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-5);
}

.panel__placeholder {
  padding: var(--space-8);
  text-align: center;
  color: var(--text-muted);
}

@media (max-width: 980px) {
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 520px) {
  .stat-grid {
    grid-template-columns: 1fr;
  }
}
</style>
