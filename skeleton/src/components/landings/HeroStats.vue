<template>
  <dl class="hero-stats">
    <div class="stat"><dt>등록 도서</dt><dd>{{ fmtNumber(items.length) }}<small>권</small></dd></div>
    <div class="stat"><dt>누적 판매</dt><dd>{{ fmtCompact(totalSales) }}<small>부</small></dd></div>
    <div class="stat"><dt>평균 평점</dt><dd>{{ fmtDecimal(avgRating, 2) }}<small>/ 5</small></dd></div>
    <div class="stat"><dt>출판사</dt><dd>{{ fmtNumber(publishers) }}<small>곳</small></dd></div>
    <div class="stat"><dt>독서 노트</dt><dd>{{ fmtNumber(posts.length) }}<small>편</small></dd></div>
  </dl>
</template>

<script setup>
// F1104 서비스 규모를 한눈에 보여 주는 요약 수치
import { computed } from 'vue'
import { fmtCompact, fmtDecimal, fmtNumber } from '@/utils/format'
import { mean } from '@/utils/preprocess'

const props = defineProps({
  items: { type: Array, required: true },
  posts: { type: Array, required: true },
})
const totalSales = computed(() => props.items.reduce((s, i) => s + (i.sales ?? 0), 0))
const avgRating = computed(() => mean(props.items.filter((i) => i.rating != null).map((i) => i.rating)))
const publishers = computed(() => new Set(props.items.map((i) => i.publisher)).size)
</script>
