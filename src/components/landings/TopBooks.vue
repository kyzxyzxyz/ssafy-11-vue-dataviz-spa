<template>
  <section class="section">
    <div class="section-head">
      <h2>판매량 TOP {{ limit }}</h2>
      <div class="segmented" role="tablist" aria-label="정렬 기준">
        <button v-for="o in options" :key="o.key" role="tab" :aria-selected="metric === o.key" :class="{ on: metric === o.key }" @click="metric = o.key">
          {{ o.label }}
        </button>
      </div>
    </div>
    <ol class="top-list">
      <li v-for="(item, idx) in top" :key="item.id">
        <RouterLink :to="{ name: 'ItemDetail', params: { itemId: item.id } }" class="top-item">
          <span class="rank">{{ idx + 1 }}</span>
          <BookCover :item="item" class="top-cover" />
          <span class="top-title">{{ item.title }}</span>
          <span class="top-sub">{{ item.author }}</span>
          <span class="top-value">{{ display(item) }}</span>
        </RouterLink>
      </li>
    </ol>
  </section>
</template>

<script setup>
// F1104 주요 항목 TOP N — 판매량 / 평점 / 리뷰 수 기준
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import BookCover from '@/components/common/BookCover.vue'
import { fmtCompact } from '@/utils/format'

const props = defineProps({ items: { type: Array, required: true }, limit: { type: Number, default: 10 } })

const options = [
  { key: 'sales', label: '판매량' },
  { key: 'rating', label: '평점' },
  { key: 'reviews', label: '리뷰 수' },
]
const metric = ref('sales')

const top = computed(() => {
  const k = metric.value
  // 평점은 동점이 많으므로 리뷰 수가 많은 순으로 한 번 더 정렬
  return props.items
    .filter((i) => i[k] != null)
    .toSorted((a, b) => b[k] - a[k] || (b.reviews ?? 0) - (a.reviews ?? 0))
    .slice(0, props.limit)
})
const display = (item) =>
  metric.value === 'rating' ? `★ ${item.rating}` : metric.value === 'sales' ? `${fmtCompact(item.sales)}부` : `리뷰 ${fmtCompact(item.reviews)}`
</script>
