<script setup lang="ts">
import { useAuth } from '../auth/useAuth'

const { isAuthenticated, isLoading, user, login, logout } = useAuth()
</script>

<template>
  <div class="auth-panel">
    <p v-if="isLoading">Checking session…</p>
    <template v-else-if="isAuthenticated">
      <span>Signed in as {{ user?.name ?? user?.email ?? 'user' }}</span>
      <button type="button" @click="logout">Log out</button>
    </template>
    <button v-else type="button" @click="login">Log in</button>
  </div>
</template>
