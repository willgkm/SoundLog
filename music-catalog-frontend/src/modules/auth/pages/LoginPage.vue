<template>
  <AuthLayout>
    <div class="form-wrapper">
      <h2>Bem-vindo de volta</h2>
      <p class="subtitle">Entre para acessar sua biblioteca musical.</p>
      <LoginForm :loading="authStore.isLoading" @submit="handleSubmit" />
      <div class="form-footer">
        <span>Não tem conta?</span>
        <RouterLink to="/register">Criar conta</RouterLink>
      </div>
      <a-alert v-if="authStore.error" type="error" :message="authStore.error" show-icon />
    </div>
  </AuthLayout>
</template>

<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router';
import { message } from 'ant-design-vue';
import AuthLayout from '../../../layouts/AuthLayout.vue';
import LoginForm from '../components/LoginForm.vue';
import { useAuthStore } from '../../../store/auth.store';

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

async function handleSubmit(payload: { email: string; password: string }) {
  try {
    await authStore.login(payload);
    message.success('Autenticado com sucesso.');
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/tracks';
    router.push(redirect);
  } catch (error) {
    message.error('Não foi possível entrar.');
  }
}
</script>

<style scoped>
.form-wrapper {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.subtitle {
  color: #6c6c6c;
  margin-bottom: 1rem;
}

.form-footer {
  display: flex;
  gap: 0.25rem;
}
</style>
