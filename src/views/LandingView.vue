<template>
  <section class="landing">
    <div class="hero">
      <div class="hero-text">
        <p class="eyebrow">도서 데이터 분석 · 창작 지원</p>
        <h1>숫자로 읽고, 글로 남기는 독서</h1>
        <p class="lead">
          도서 {{ fmtNumber(items.length) }}권의 평점·판매량·리뷰를 탐색하고, 차트로 발견한 이야기를 독서 노트로 남겨 보세요.
          AI가 시각화를 해석하고 글쓰기를 도와줍니다.
        </p>
        <div class="hero-actions">
          <RouterLink class="btn primary" :to="{ name: 'ItemsList' }">도서 둘러보기</RouterLink>
          <RouterLink class="btn" :to="{ name: 'Insights' }">인사이트 대시보드</RouterLink>
        </div>
      </div>
      <HeroStats :items="items" :posts="posts" />
    </div>

    <TopBooks :items="items" />
    <GenreShowcase :items="items" />
    <div class="grid-2">
      <PopularPosts :posts="posts" />
      <NewReleases :items="items" />
    </div>
  </section>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import HeroStats from '@/components/landings/HeroStats.vue'
import TopBooks from '@/components/landings/TopBooks.vue'
import GenreShowcase from '@/components/landings/GenreShowcase.vue'
import PopularPosts from '@/components/landings/PopularPosts.vue'
import NewReleases from '@/components/landings/NewReleases.vue'
import { fmtNumber } from '@/utils/format'

defineProps({
  items: { type: Array, required: true },
  posts: { type: Array, required: true },
})
</script>
