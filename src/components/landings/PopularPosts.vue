<template>
  <section class="section">
    <div class="section-head">
      <h2>인기 독서 노트</h2>
      <RouterLink :to="{ name: 'PostsList' }" class="more">전체 보기 →</RouterLink>
    </div>
    <p v-if="!popular.length" class="empty">아직 작성된 독서 노트가 없습니다. 도서 상세에서 첫 글을 남겨 보세요.</p>
    <ul v-else class="post-mini-list">
      <li v-for="p in popular" :key="p.id">
        <RouterLink :to="{ name: 'PostDetail', params: { postId: p.id } }">
          <span class="post-mini-title">{{ p.title }}</span>
          <span class="muted small">{{ p.itemTitle }} · ♥ {{ p.likes }} · 댓글 {{ p.comments.length }} · 조회 {{ p.views }}</span>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>

<script setup>
// F1104 인기 게시글 — 좋아요·댓글·조회수를 합한 점수 순
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({ posts: { type: Array, required: true } })
const score = (p) => p.likes * 3 + p.comments.length * 2 + p.views
const popular = computed(() => props.posts.toSorted((a, b) => score(b) - score(a)).slice(0, 5))
</script>
