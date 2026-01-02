<template>
  <a-form layout="vertical" class="register-form" @submit.prevent="handleSubmit">
    <a-form-item label="Nome">
      <a-input v-model:value="form.name" required placeholder="Seu nome" />
    </a-form-item>

    <a-form-item label="Email">
      <a-input v-model:value="form.email" type="email" required placeholder="seu-email@exemplo.com" />
    </a-form-item>

    <a-form-item label="Senha">
      <a-input-password v-model:value="form.password" required placeholder="Crie uma senha" />
    </a-form-item>

    <a-form-item label="Confirme a senha" :validate-status="passwordMismatch ? 'error' : undefined">
      <a-input-password v-model:value="form.confirmPassword" required placeholder="Repita a senha" />
      <small v-if="passwordMismatch" class="error-text">As senhas precisam ser iguais.</small>
    </a-form-item>

    <a-form-item>
      <a-button type="primary" html-type="submit" block :loading="loading">
        Criar conta
      </a-button>
    </a-form-item>
  </a-form>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue';

const props = defineProps<{ loading?: boolean }>();
const emit = defineEmits<{
  (e: 'submit', payload: { name: string; email: string; password: string }): void;
}>();

const form = reactive({
  name: '',
  email: '',
  password: '',
  confirmPassword: ''
});

const passwordMismatch = computed(
  () => form.password !== form.confirmPassword && form.confirmPassword.length > 0
);

function handleSubmit() {
  if (passwordMismatch.value) return;
  if (!form.name || !form.email || !form.password) return;
  emit('submit', { name: form.name, email: form.email, password: form.password });
}
</script>

<style scoped>
.error-text {
  color: #ff4d4f;
}
</style>
