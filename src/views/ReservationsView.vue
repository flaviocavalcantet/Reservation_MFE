<script setup lang="ts">
/**
 * Reservations view: a toolbar (search, status tabs, sort) over the reservation
 * list. Filtering/sorting is local; mutations are emitted up to the shell.
 */
import { computed, ref } from 'vue'
import ReservationList from '../components/ReservationList.vue'
import EmptyState from '../components/ui/EmptyState.vue'
import BaseButton from '../components/ui/BaseButton.vue'
import AppIcon from '../components/ui/AppIcon.vue'
import type { Reservation } from '../types/reservation'
import type { StatusFilter } from '../types/navigation'
import { formatDateTime } from '../utils/datetime'

const props = defineProps<{
  reservations: Reservation[]
  loading: boolean
  error: string | null
  statusFilter: StatusFilter
}>()

const emit = defineEmits<{
  new: []
  confirm: [id: string]
  cancel: [id: string]
  'update:statusFilter': [status: StatusFilter]
}>()

type SortKey = 'startDesc' | 'startAsc' | 'recent'

const search = ref('')
const sort = ref<SortKey>('startDesc')

const statusTabs: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'Created', label: 'Pending' },
  { key: 'Confirmed', label: 'Confirmed' },
  { key: 'Cancelled', label: 'Cancelled' },
]

const sortOptions: { key: SortKey; label: string }[] = [
  { key: 'startDesc', label: 'Start date (newest)' },
  { key: 'startAsc', label: 'Start date (oldest)' },
  { key: 'recent', label: 'Recently created' },
]

function searchableText(r: Reservation): string {
  return `${r.id} ${r.status} ${formatDateTime(r.startDate)} ${formatDateTime(r.endDate)}`.toLowerCase()
}

const filtered = computed(() => {
  const query = search.value.trim().toLowerCase()

  const byStatus = props.reservations.filter(
    (r) => props.statusFilter === 'all' || r.status === props.statusFilter,
  )

  const bySearch = query ? byStatus.filter((r) => searchableText(r).includes(query)) : byStatus

  const sorted = [...bySearch]
  sorted.sort((a, b) => {
    switch (sort.value) {
      case 'startAsc':
        return new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
      case 'recent':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      case 'startDesc':
      default:
        return new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    }
  })
  return sorted
})

// Show the "no matches" state only when filters/search exclude everything but
// reservations do exist; otherwise let ReservationList render its own states.
const showNoMatches = computed(
  () =>
    !props.loading &&
    !props.error &&
    props.reservations.length > 0 &&
    filtered.value.length === 0,
)

function clearFilters(): void {
  search.value = ''
  emit('update:statusFilter', 'all')
}
</script>

<template>
  <div class="reservations">
    <div class="toolbar">
      <div class="toolbar__search">
        <AppIcon name="search" size="1.05rem" />
        <input
          v-model="search"
          class="toolbar__search-input"
          type="search"
          placeholder="Search by id, date or status"
          aria-label="Search reservations"
        />
      </div>

      <div class="toolbar__tabs" role="tablist" aria-label="Filter by status">
        <button
          v-for="tab in statusTabs"
          :key="tab.key"
          type="button"
          role="tab"
          class="tab"
          :class="{ 'tab--active': statusFilter === tab.key }"
          :aria-selected="statusFilter === tab.key"
          @click="emit('update:statusFilter', tab.key)"
        >
          {{ tab.label }}
        </button>
      </div>

      <label class="toolbar__sort">
        <span class="sr-only">Sort reservations</span>
        <select v-model="sort" class="field-control toolbar__sort-select">
          <option v-for="option in sortOptions" :key="option.key" :value="option.key">
            {{ option.label }}
          </option>
        </select>
      </label>
    </div>

    <EmptyState
      v-if="showNoMatches"
      icon="search"
      title="No matching reservations"
      description="No reservations match the current search or filter."
    >
      <BaseButton variant="secondary" @click="clearFilters">Clear filters</BaseButton>
    </EmptyState>

    <ReservationList
      v-else
      :reservations="filtered"
      :loading="loading"
      :error="error"
      @confirm="emit('confirm', $event)"
      @cancel="emit('cancel', $event)"
      @new="emit('new')"
    />
  </div>
</template>

<style scoped>
.reservations {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.toolbar {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-wrap: wrap;
}

.toolbar__search {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex: 1 1 240px;
  min-width: 200px;
  padding: 0 var(--space-3);
  color: var(--text-subtle);
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.toolbar__search:focus-within {
  border-color: var(--brand-400);
  box-shadow: 0 0 0 3px var(--brand-100);
}

.toolbar__search-input {
  flex: 1;
  padding: 0.55rem 0;
  font-size: 0.92rem;
  color: var(--text);
  background: transparent;
  border: none;
  outline: none;
}

.toolbar__tabs {
  display: inline-flex;
  padding: 3px;
  background: var(--surface-sunken);
  border-radius: var(--radius-md);
}

.tab {
  padding: 0.4rem 0.8rem;
  font-size: 0.85rem;
  font-weight: 550;
  color: var(--text-muted);
  background: transparent;
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
}

.tab:hover {
  color: var(--text);
}

.tab--active {
  color: var(--brand-700);
  background: var(--surface);
  box-shadow: var(--shadow-sm);
}

.toolbar__sort-select {
  width: auto;
  cursor: pointer;
}

@media (max-width: 640px) {
  .toolbar__sort,
  .toolbar__sort-select {
    width: 100%;
  }
}
</style>
