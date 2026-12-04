<template>
  <section class="section">
    <div class="section-head">
      <h2>{{ latestYear }}년 신간 화제작</h2>
      <RouterLink :to="{ name: 'ItemsList', query: { sort: 'year' } }" class="more">신간 보기 →</RouterLink>
    </div>
    <ul class="post-mini-list">
      <li v-for="item in list" :key="item.id">
        <RouterLink :to="{ name: 'ItemDetail', params: { itemId: item.id } }">
          <span class="post-mini-title">{{ item.title }}</span>
          <span class="muted small">{{ item.author }} · ★ {{ item.rating }} · 리뷰 {{ fmtNumber(item.reviews) }}</span>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>

<script setup>
// F1104 가장 최근 출간 연도의 도서 중 리뷰가 많은 순
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { fmtNumber } from '@/utils/format'

const props = defineProps({ items: { type: Array, required: true } })
const latestYear = computed(() => Math.max(...props.items.map((i) => i.year ?? 0)))
const list = computed(() =>
  props.items
    .filter((i) => i.year === latestYear.value)
    .toSorted((a, b) => (b.reviews ?? 0) - (a.reviews ?? 0))
    .slice(0, 5),
)
</script>
