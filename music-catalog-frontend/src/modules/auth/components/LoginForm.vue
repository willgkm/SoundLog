<template>
  <a-form layout="vertical" class="login-form" @submit.prevent="handleSubmit">
    <a-form-item label="Email">
      <a-input
        v-model:value="form.email"
        type="email"
        required
        data-testid="email-input"
        placeholder="seu-email@exemplo.com"
      />
    </a-form-item>

    <a-form-item label="Senha">
      <a-input-password
        v-model:value="form.password"
        required
        data-testid="password-input"
        placeholder="Sua senha"
      />
    </a-form-item>

    <a-form-item>
      <a-button type="primary" html-type="submit" block :loading="loading" data-testid="login-submit">
        Entrar
      </a-button>
    </a-form-item>
  </a-form>
</template>

<script setup lang="ts">
import { reactive } from 'vue';

const props = defineProps<{ loading?: boolean }>();
const emit = defineEmits<{
  (e: 'submit', payload: { email: string; password: string }): void;
}>();

const form = reactive({
  email: '',
  password: ''
});

function handleSubmit() {
  if (!form.email || !form.password) return;
  emit('submit', { ...form });
}
</script>

<style scoped>
.login-form {
  width: 100%;
}
</style>
