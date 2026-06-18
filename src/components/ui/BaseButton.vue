<script setup lang="ts">
/**
 * Reusable button primitive.
 *
 * Drives every actionable control in the app so variants/sizes/loading states
 * stay consistent. Renders a native <button> and forwards `type`, so it works
 * as a form submit button and remains accessible. The `disabled` attribute is
 * set whenever the button is explicitly disabled *or* loading.
 */
import AppIcon, { type IconName } from './AppIcon.vue'

withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
    size?: 'sm' | 'md'
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
    loading?: boolean
    block?: boolean
    icon?: IconName
  }>(),
  {
    variant: 'primary',
    size: 'md',
    type: 'button',
    disabled: false,
    loading: false,
    block: false,
  },
)
</script>

<template>
  <button
    :type="type"
    class="btn"
    :class="[`btn--${variant}`, `btn--${size}`, { 'btn--block': block, 'btn--loading': loading }]"
    :disabled="disabled || loading"
  >
    <span v-if="loading" class="btn__spinner" aria-hidden="true" />
    <AppIcon v-else-if="icon" :name="icon" size="1.1em" />
    <span class="btn__label"><slot /></span>
  </button>
</template>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45em;
  font-weight: 600;
  line-height: 1;
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease,
    box-shadow 0.15s ease, transform 0.05s ease;
}

.btn:active:not(:disabled) {
  transform: translateY(0.5px);
}

.btn:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.btn--sm {
  padding: 0.4rem 0.7rem;
  font-size: 0.85rem;
}

.btn--md {
  padding: 0.55rem 0.95rem;
  font-size: 0.92rem;
}

.btn--block {
  width: 100%;
}

.btn--primary {
  background: var(--brand-600);
  color: var(--text-on-brand);
  box-shadow: var(--shadow-sm);
}

.btn--primary:hover:not(:disabled) {
  background: var(--brand-700);
}

.btn--secondary {
  background: var(--surface);
  color: var(--text);
  border-color: var(--border-strong);
}

.btn--secondary:hover:not(:disabled) {
  background: var(--surface-muted);
  border-color: var(--text-subtle);
}

.btn--ghost {
  background: transparent;
  color: var(--text-muted);
}

.btn--ghost:hover:not(:disabled) {
  background: var(--surface-sunken);
  color: var(--text);
}

.btn--danger {
  background: var(--danger);
  color: #fff;
  box-shadow: var(--shadow-sm);
}

.btn--danger:hover:not(:disabled) {
  background: #b91c1c;
}

.btn__spinner {
  width: 1em;
  height: 1em;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: btn-spin 0.6s linear infinite;
}

@keyframes btn-spin {
  to {
    transform: rotate(360deg);
  }
}

.btn__label:empty {
  display: none;
}
</style>
