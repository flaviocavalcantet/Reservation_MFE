<script setup lang="ts">
/**
 * Unauthenticated landing screen. Offers two ways in: a username/password
 * sign-in / registration form (custom JWT) and the Auth0 hosted-login redirect.
 * On success, useAuth flips `isAuthenticated` and the shell takes over.
 */
import { ref } from 'vue'
import axios from 'axios'
import BaseButton from '../components/ui/BaseButton.vue'
import ThemeToggle from '../components/ui/ThemeToggle.vue'
import CredentialsForm from '../components/auth/CredentialsForm.vue'
import { useAuth } from '../auth/useAuth'

const { login, loginWithPassword, register } = useAuth()

type Mode = 'signin' | 'register'

const mode = ref<Mode>('signin')
const loading = ref(false)
const error = ref<string | null>(null)

function setMode(next: Mode): void {
  mode.value = next
  error.value = null
}

function authErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string } | undefined
    if (data?.message) return data.message
    if (err.response?.status === 401) return 'Invalid email or password.'
    if (err.response?.status === 409) return 'An account with this email already exists.'
    return err.message
  }
  return 'Something went wrong. Please try again.'
}

async function handleSubmit(payload: {
  fullName: string
  email: string
  password: string
}): Promise<void> {
  loading.value = true
  error.value = null
  try {
    if (mode.value === 'signin') {
      await loginWithPassword({ email: payload.email, password: payload.password })
    } else {
      await register(payload)
    }
  } catch (err) {
    error.value = authErrorMessage(err)
  } finally {
    loading.value = false
  }
}

async function continueWithAuth0(): Promise<void> {
  error.value = null
  try {
    await login()
  } catch (err) {
    error.value = authErrorMessage(err)
  }
}
</script>

<template>
  <div class="login">
    <div class="login__toggle">
      <ThemeToggle />
    </div>

    <div class="login__card">
      <div class="login__brand">
        <img src="/favicon.svg" alt="" width="40" height="40" />
        <span>Reservations</span>
      </div>

      <h1 class="login__title">{{ mode === 'register' ? 'Create your account' : 'Welcome back' }}</h1>
      <p class="login__subtitle">
        {{
          mode === 'register'
            ? 'Sign up to start managing reservations.'
            : 'Sign in to manage your reservations.'
        }}
      </p>

      <div class="login__tabs" role="tablist" aria-label="Authentication mode">
        <button
          type="button"
          role="tab"
          class="login__tab"
          :class="{ 'login__tab--active': mode === 'signin' }"
          :aria-selected="mode === 'signin'"
          @click="setMode('signin')"
        >
          Sign in
        </button>
        <button
          type="button"
          role="tab"
          class="login__tab"
          :class="{ 'login__tab--active': mode === 'register' }"
          :aria-selected="mode === 'register'"
          @click="setMode('register')"
        >
          Create account
        </button>
      </div>

      <CredentialsForm :mode="mode" :loading="loading" :error="error" @submit="handleSubmit" />

      <div class="login__divider"><span>or</span></div>

      <BaseButton variant="secondary" block icon="logout" @click="continueWithAuth0">
        Continue with Auth0
      </BaseButton>
    </div>
  </div>
</template>

<style scoped>
.login {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 100vh;
  padding: var(--space-6);
  background: radial-gradient(1200px 600px at 50% -10%, var(--brand-100), var(--bg));
}

.login__toggle {
  position: absolute;
  top: var(--space-6);
  right: var(--space-6);
}

.login__card {
  width: 100%;
  max-width: 420px;
  padding: var(--space-8);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-lg);
}

.login__brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  font-size: 1.1rem;
  font-weight: 700;
  margin-bottom: var(--space-6);
}

.login__title {
  font-size: 1.5rem;
  margin-bottom: var(--space-2);
}

.login__subtitle {
  color: var(--text-muted);
  margin-bottom: var(--space-6);
}

.login__tabs {
  display: flex;
  padding: 3px;
  margin-bottom: var(--space-5);
  background: var(--surface-sunken);
  border-radius: var(--radius-md);
}

.login__tab {
  flex: 1;
  padding: 0.5rem 0.8rem;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-muted);
  background: transparent;
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
}

.login__tab:hover {
  color: var(--text);
}

.login__tab--active {
  color: var(--brand-700);
  background: var(--surface);
  box-shadow: var(--shadow-sm);
}

.login__divider {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin: var(--space-5) 0;
  color: var(--text-subtle);
  font-size: 0.8rem;
}

.login__divider::before,
.login__divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--border);
}
</style>
