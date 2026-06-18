<script setup lang="ts">
/**
 * Renders the global toast queue (see `useToasts`). Mounted once in App.vue and
 * teleported to <body> so toasts float above all content.
 */
import { computed } from 'vue'
import AppIcon, { type IconName } from './AppIcon.vue'
import { useToasts, type ToastTone } from '../../composables/useToasts'

const { toasts, dismiss } = useToasts()

const ICONS: Record<ToastTone, IconName> = {
  success: 'check-circle',
  error: 'x-circle',
  info: 'info',
}
const iconFor = computed(() => (tone: ToastTone) => ICONS[tone])
</script>

<template>
  <Teleport to="body">
    <div class="toast-host" aria-live="polite" aria-atomic="false">
      <TransitionGroup name="toast">
        <div v-for="toast in toasts" :key="toast.id" class="toast" :class="`toast--${toast.tone}`">
          <AppIcon :name="iconFor(toast.tone)" size="1.15rem" :stroke-width="2.2" />
          <span class="toast__message">{{ toast.message }}</span>
          <button class="toast__close" type="button" aria-label="Dismiss" @click="dismiss(toast.id)">
            <AppIcon name="x" size="0.95rem" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-host {
  position: fixed;
  bottom: var(--space-6);
  right: var(--space-6);
  z-index: 1100;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  max-width: min(380px, calc(100vw - 2 * var(--space-6)));
}

.toast {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  background: var(--surface);
  border: 1px solid var(--border);
  border-left-width: 4px;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
}

.toast--success {
  border-left-color: var(--success);
  color: var(--success-text);
}
.toast--error {
  border-left-color: var(--danger);
  color: var(--danger-text);
}
.toast--info {
  border-left-color: var(--info);
  color: var(--info-text);
}

.toast__message {
  flex: 1;
  font-size: 0.9rem;
  color: var(--text);
}

.toast__close {
  display: grid;
  place-items: center;
  color: var(--text-subtle);
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 2px;
  border-radius: var(--radius-sm);
}

.toast__close:hover {
  color: var(--text);
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(16px);
}
</style>
