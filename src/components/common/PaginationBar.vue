<template>
  <nav v-if="totalPages > 1" class="pagination" aria-label="페이지 이동">
    <button class="btn ghost sm" :disabled="page === 1" @click="go(1)" aria-label="첫 페이지">«</button>
    <button class="btn ghost sm" :disabled="page === 1" @click="go(page - 1)" aria-label="이전 페이지">‹</button>
    <button
      v-for="p in pages"
      :key="p"
      class="btn sm"
      :class="p === page ? 'primary' : 'ghost'"
      :aria-current="p === page ? 'page' : undefined"
      @click="go(p)"
    >{{ p }}</button>
    <button class="btn ghost sm" :disabled="page === totalPages" @click="go(page + 1)" aria-label="다음 페이지">›</button>
    <button class="btn ghost sm" :disabled="page === totalPages" @click="go(totalPages)" aria-label="마지막 페이지">»</button>
  </nav>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  page: { type: Number, required: true },
  totalPages: { type: Number, required: true },
})
const emit = defineEmits(['change'])

// 현재 페이지 주변 최대 7개 번호만 보여 준다
const pages = computed(() => {
  const span = 3
  let start = Math.max(1, props.page - span)
  const end = Math.min(props.totalPages, start + span * 2)
  start = Math.max(1, end - span * 2)
  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
})
const go = (p) => emit('change', p)
</script>
