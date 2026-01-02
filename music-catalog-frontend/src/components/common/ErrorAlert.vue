<template>
  <a-alert v-if="message" type="error" :message="message" show-icon />
</template>

<script setup lang="ts">
const props = defineProps<{ message?: string | null }>();
</script>
