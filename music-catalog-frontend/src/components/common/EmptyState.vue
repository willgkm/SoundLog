<template>
  <div class="empty-state">
    <a-empty :description="description">
      <slot />
    </a-empty>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ description?: string }>();
</script>

<style scoped>
.empty-state {
  padding: 2rem 0;
}
</style>
