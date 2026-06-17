<script setup lang="ts">
/**
 * Application sidebar: brand, primary navigation, live status filters, the
 * signed-in account block and an API connectivity indicator.
 *
 * Purely presentational - it emits navigation intent and the shell (App.vue)
 * owns the state. On narrow screens it becomes an off-canvas drawer toggled via
 * the `open` prop.
 */
import { computed } from 'vue'
import AppIcon, { type IconName } from '../ui/AppIcon.vue'
import type { ApiStatus } from '../../composables/useHealth'
import type { ReservationStatus } from '../../types/reservation'
import type { StatusCounts, StatusFilter, ViewKey } from '../../types/navigation'

const props = defineProps<{
  activeView: ViewKey
  statusFilter: StatusFilter
  counts: StatusCounts
  userLabel: string
  apiStatus: ApiStatus
  open: boolean
}>()

const emit = defineEmits<{
  'select-view': [view: ViewKey]
  'select-status': [status: StatusFilter]
  logout: []
  close: []
}>()

const navItems: { key: ViewKey; label: string; icon: IconName }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { key: 'reservations', label: 'Reservations', icon: 'list' },
]

const statusItems: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'Created', label: 'Pending' },
  { key: 'Confirmed', label: 'Confirmed' },
  { key: 'Cancelled', label: 'Cancelled' },
]

const apiLabel = computed(
  () => ({ checking: 'Checking…', online: 'API online', offline: 'API offline' })[props.apiStatus],
)

const initials = computed(() => props.userLabel.trim().charAt(0).toUpperCase() || '?')

function dotClass(status: StatusFilter): string {
  return status === 'all' ? 'dot--all' : `dot--${(status as ReservationStatus).toLowerCase()}`
}
</script>

<template>
  <!-- Backdrop for the mobile drawer -->
  <div v-if="open" class="sidebar-backdrop" @click="emit('close')" />

  <aside class="sidebar" :class="{ 'sidebar--open': open }">
    <div class="sidebar__brand">
      <img src="/favicon.svg" alt="" class="sidebar__logo" width="28" height="28" />
      <span class="sidebar__brand-name">Reservations</span>
    </div>

    <nav class="sidebar__nav" aria-label="Primary">
      <p class="sidebar__section-label">Menu</p>
      <button
        v-for="item in navItems"
        :key="item.key"
        type="button"
        class="nav-item"
        :class="{ 'nav-item--active': activeView === item.key }"
        :aria-current="activeView === item.key ? 'page' : undefined"
        @click="emit('select-view', item.key)"
      >
        <AppIcon :name="item.icon" size="1.15rem" />
        <span>{{ item.label }}</span>
      </button>
    </nav>

    <div class="sidebar__nav">
      <p class="sidebar__section-label">Filter by status</p>
      <button
        v-for="item in statusItems"
        :key="item.key"
        type="button"
        class="nav-item nav-item--filter"
        :class="{ 'nav-item--active': activeView === 'reservations' && statusFilter === item.key }"
        @click="emit('select-status', item.key)"
      >
        <span class="status-dot" :class="dotClass(item.key)" />
        <span>{{ item.label }}</span>
        <span class="nav-item__count">{{ counts[item.key] }}</span>
      </button>
    </div>

    <div class="sidebar__footer">
      <div class="api-status">
        <span class="api-status__dot" :class="`api-status__dot--${apiStatus}`" />
        {{ apiLabel }}
      </div>

      <div class="account">
        <div class="account__avatar">{{ initials }}</div>
        <div class="account__info">
          <span class="account__label">Signed in</span>
          <span class="account__name" :title="userLabel">{{ userLabel }}</span>
        </div>
        <button type="button" class="account__logout" aria-label="Log out" @click="emit('logout')">
          <AppIcon name="logout" size="1.1rem" />
        </button>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  width: 264px;
  flex-shrink: 0;
  padding: var(--space-5) var(--space-4);
  background: linear-gradient(180deg, var(--sidebar-bg-from), var(--sidebar-bg-to));
  color: var(--sidebar-text);
}

.sidebar__brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-2) var(--space-5);
}

.sidebar__logo {
  border-radius: var(--radius-sm);
}

.sidebar__brand-name {
  font-size: 1.05rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: #fff;
}

.sidebar__nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-bottom: var(--space-5);
}

.sidebar__section-label {
  padding: 0 var(--space-3) var(--space-2);
  font-size: 0.72rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--sidebar-text-muted);
}

.nav-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
  padding: 0.55rem var(--space-3);
  font-size: 0.92rem;
  font-weight: 550;
  color: var(--sidebar-text);
  background: transparent;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  text-align: left;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
}

.nav-item--active {
  background: var(--sidebar-active-bg);
  color: var(--sidebar-active-text);
}

.nav-item--filter {
  font-weight: 500;
}

.nav-item__count {
  margin-left: auto;
  min-width: 22px;
  padding: 1px 7px;
  font-size: 0.75rem;
  font-weight: 600;
  text-align: center;
  color: var(--sidebar-text);
  background: rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-full);
}

.status-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex-shrink: 0;
}
.dot--all {
  background: var(--brand-400);
}
.dot--created {
  background: #38bdf8;
}
.dot--confirmed {
  background: #4ade80;
}
.dot--cancelled {
  background: #f87171;
}

.sidebar__footer {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding-top: var(--space-4);
  border-top: 1px solid var(--sidebar-border);
}

.api-status {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: 0 var(--space-2);
  font-size: 0.78rem;
  color: var(--sidebar-text-muted);
}

.api-status__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.api-status__dot--online {
  background: #4ade80;
  box-shadow: 0 0 0 3px rgba(74, 222, 128, 0.18);
}
.api-status__dot--offline {
  background: #f87171;
  box-shadow: 0 0 0 3px rgba(248, 113, 113, 0.18);
}
.api-status__dot--checking {
  background: #fbbf24;
}

.account {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2);
  border-radius: var(--radius-md);
  background: rgba(255, 255, 255, 0.04);
}

.account__avatar {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  font-weight: 700;
  color: #fff;
  background: var(--brand-500);
  border-radius: var(--radius-full);
}

.account__info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.account__label {
  font-size: 0.7rem;
  color: var(--sidebar-text-muted);
}

.account__name {
  font-size: 0.85rem;
  color: #fff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.account__logout {
  margin-left: auto;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  color: var(--sidebar-text-muted);
  background: transparent;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.account__logout:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.sidebar-backdrop {
  display: none;
}

/* Mobile: off-canvas drawer */
@media (max-width: 860px) {
  .sidebar {
    position: fixed;
    inset: 0 auto 0 0;
    z-index: 90;
    transform: translateX(-100%);
    transition: transform 0.25s ease;
    box-shadow: var(--shadow-lg);
  }
  .sidebar--open {
    transform: translateX(0);
  }
  .sidebar-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 80;
    background: rgba(20, 18, 31, 0.45);
  }
}
</style>
