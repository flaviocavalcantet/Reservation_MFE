<script setup lang="ts">
/**
 * Email/password form used for both username/password sign-in and registration.
 * The `mode` prop toggles the extra "Full name" field (required by the register
 * endpoint). Emits the collected credentials; the parent performs the request.
 */
import { reactive } from 'vue'
import BaseButton from '../ui/BaseButton.vue'
import AppIcon from '../ui/AppIcon.vue'

const props = defineProps<{
  mode: 'signin' | 'register'
  loading: boolean
  error: string | null
}>()

const emit = defineEmits<{
  submit: [payload: { fullName: string; email: string; password: string }]
}>()

const form = reactive({ fullName: '', email: '', password: '' })

function handleSubmit(): void {
  emit('submit', {
    fullName: form.fullName.trim(),
    email: form.email.trim(),
    password: form.password,
  })
}
</script>

<template>
  <form class="credentials-form" @submit.prevent="handleSubmit">
    <label v-if="mode === 'register'" class="field">
      <span class="field__label">Full name</span>
      <input
        v-model="form.fullName"
        class="field-control"
        type="text"
        autocomplete="name"
        required
        minlength="2"
        placeholder="Ada Lovelace"
      />
    </label>

    <label class="field">
      <span class="field__label">Email</span>
      <input
        v-model="form.email"
        class="field-control"
        type="email"
        autocomplete="email"
        required
        placeholder="you@example.com"
      />
    </label>

    <label class="field">
      <span class="field__label">Password</span>
      <input
        v-model="form.password"
        class="field-control"
        type="password"
        :autocomplete="mode === 'register' ? 'new-password' : 'current-password'"
        required
        minlength="6"
        placeholder="••••••••"
      />
    </label>

    <p v-if="error" class="error" role="alert">
      <AppIcon name="alert" size="1rem" />
      {{ error }}
    </p>

    <BaseButton type="submit" block :loading="loading">
      {{ mode === 'register' ? 'Create account' : 'Sign in' }}
    </BaseButton>
  </form>
</template>

<style scoped>
.credentials-form {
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
  margin: calc(-1 * var(--space-1)) 0 0;
  color: var(--danger-text);
  font-size: 0.88rem;
}
</style>
