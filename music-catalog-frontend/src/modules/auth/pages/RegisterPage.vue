<template>
  <AuthLayout>
    <div class="form-wrapper">
      <h2>Crie sua conta</h2>
      <p class="subtitle">Organize seu catálogo musical pessoal.</p>
      <RegisterForm :loading="authStore.isLoading" @submit="handleSubmit" />
      <div class="form-footer">
        <span>Já possui conta?</span>
        <RouterLink to="/login">Entrar</RouterLink>
      </div>
      <a-alert v-if="authStore.error" type="error" :message="authStore.error" show-icon />
    </div>
  </AuthLayout>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import AuthLayout from '../../../layouts/AuthLayout.vue';
import RegisterForm from '../components/RegisterForm.vue';
import { useAuthStore } from '../../../store/auth.store';

const authStore = useAuthStore();
const router = useRouter();

async function handleSubmit(payload: { name: string; email: string; password: string }) {
  try {
    await authStore.register(payload);
    message.success('Conta criada com sucesso!');
    router.push('/tracks');
  } catch (error) {
    message.error('Não foi possível concluir o cadastro.');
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
