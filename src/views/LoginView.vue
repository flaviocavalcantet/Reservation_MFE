<script setup lang="ts">
/**
 * Unauthenticated landing screen. Presents the product and a single call to
 * action that kicks off the Auth0 Authorization Code + PKCE redirect.
 */
import BaseButton from '../components/ui/BaseButton.vue'
import AppIcon, { type IconName } from '../components/ui/AppIcon.vue'
import ThemeToggle from '../components/ui/ThemeToggle.vue'
import { useAuth } from '../auth/useAuth'

const { login, error } = useAuth()

const highlights: { icon: IconName; title: string; text: string }[] = [
  { icon: 'calendar', title: 'Manage stays', text: 'Create, confirm and cancel reservations in seconds.' },
  { icon: 'dashboard', title: 'Live overview', text: 'Track pending, confirmed and cancelled at a glance.' },
  { icon: 'check-circle', title: 'Secure by default', text: 'Authenticated with Auth0 and a per-request token.' },
]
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

      <h1 class="login__title">Welcome back</h1>
      <p class="login__subtitle">
        Sign in to manage reservations, review upcoming stays and keep everything on track.
      </p>

      <ul class="login__highlights">
        <li v-for="item in highlights" :key="item.title">
          <span class="login__highlight-icon"><AppIcon :name="item.icon" size="1.15rem" /></span>
          <span>
            <strong>{{ item.title }}</strong>
            <span class="login__highlight-text">{{ item.text }}</span>
          </span>
        </li>
      </ul>

      <BaseButton block icon="logout" @click="login">Log in to continue</BaseButton>

      <p v-if="error" class="login__error" role="alert">{{ error }}</p>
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
  font-size: 1.6rem;
  margin-bottom: var(--space-2);
}

.login__subtitle {
  color: var(--text-muted);
  margin-bottom: var(--space-6);
}

.login__highlights {
  list-style: none;
  margin: 0 0 var(--space-6);
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.login__highlights li {
  display: flex;
  gap: var(--space-3);
  align-items: flex-start;
}

.login__highlight-icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  color: var(--brand-600);
  background: var(--brand-50);
  border-radius: var(--radius-md);
}

.login__highlights strong {
  display: block;
  font-size: 0.92rem;
}

.login__highlight-text {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.login__error {
  margin-top: var(--space-4);
  color: var(--danger-text);
  font-size: 0.88rem;
  text-align: center;
}
</style>
