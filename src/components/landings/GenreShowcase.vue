<template>
  <section class="section">
    <div class="section-head">
      <h2>장르군별 둘러보기</h2>
      <p class="muted">110가지 장르 표기를 7개 장르군으로 정리했습니다</p>
    </div>
    <div class="genre-grid">
      <RouterLink
        v-for="g in groups"
        :key="g.name"
        class="genre-card"
        :to="{ name: 'ItemsList', query: { group: g.name } }"
      >
        <img :src="groupImage(g.name)" :alt="`${g.name} 대표 이미지`" loading="lazy" />
        <div class="genre-info">
          <GenreBadge :group="g.name" />
          <p><strong>{{ fmtNumber(g.count) }}</strong>권 · 평균 ★ {{ fmtDecimal(g.rating, 2) }}</p>
          <p class="muted small">대표작: {{ g.best.title }}</p>
        </div>
      </RouterLink>
    </div>
  </section>
</template>

<script setup>
// F1104 분류별 항목 — 장르군마다 도서 수, 평균 평점, 판매량 1위 도서
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import GenreBadge from '@/components/common/GenreBadge.vue'
import { fmtDecimal, fmtNumber, groupImage } from '@/utils/format'
import { GENRE_GROUPS, mean } from '@/utils/preprocess'

const props = defineProps({ items: { type: Array, required: true } })

const groups = computed(() =>
  GENRE_GROUPS.map((name) => {
    const list = props.items.filter((i) => i.genreGroup === name)
    const best = list.reduce((a, b) => ((b.sales ?? 0) > (a?.sales ?? -1) ? b : a), null)
    return { name, count: list.length, rating: mean(list.filter((i) => i.rating != null).map((i) => i.rating)), best }
  }).filter((g) => g.count),
)
</script>
