<template>
  <header class="navbar-wrap">
    <nav class="navbar">
      <RouterLink :to="{ name: 'Landing' }" class="brand">
        <span class="brand-mark" aria-hidden="true">冊</span> 책결
      </RouterLink>
      <div class="nav-links">
        <RouterLink :to="{ name: 'ItemsList' }">도서 탐색</RouterLink>
        <RouterLink :to="{ name: 'Insights' }">
          인사이트 <span v-if="clipCount" class="pill" title="게시글에 첨부할 차트">{{ clipCount }}</span>
        </RouterLink>
        <RouterLink :to="{ name: 'PostsList' }">
          독서 노트 <span class="pill muted">{{ postCount }}</span>
        </RouterLink>
      </div>
    </nav>
  </header>
</template>

<script setup>
import { RouterLink } from 'vue-router'

defineProps({
  postCount: { type: Number, default: 0 },
  clipCount: { type: Number, default: 0 },
})
</script>
