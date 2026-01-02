<template>
  <div class="auth-layout">
    <a-card class="auth-card" bordered>
      <slot />
    </a-card>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.auth-layout {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f5f5f5, #ffffff 60%);
  padding: 2rem;
}

.auth-card {
  width: 100%;
  max-width: 420px;
}
</style>
