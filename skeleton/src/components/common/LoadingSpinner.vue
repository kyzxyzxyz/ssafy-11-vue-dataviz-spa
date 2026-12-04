<template>
  <div class="spinner-wrap" role="status" aria-live="polite">
    <span class="spinner" aria-hidden="true"></span>
    <p>{{ message }}</p>
  </div>
</template>

<script setup>
defineProps({ message: { type: String, default: '불러오는 중...' } })
</script>
