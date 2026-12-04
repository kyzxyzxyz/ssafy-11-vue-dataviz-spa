<template>
  <section>
    <div class="page-head">
      <h1>독서 노트</h1>
      <p class="muted">도서 상세 페이지에서 노트를 쓸 수 있습니다 · 전체 {{ posts.length }}편</p>
    </div>
    <div class="filter-bar panel">
      <div class="chips" role="group" aria-label="장르군 필터">
        <button class="chip" :class="{ on: !group }" @click="group = ''">전체</button>
        <button v-for="g in groupsInPosts" :key="g" class="chip" :class="{ on: group === g }" :style="{ '--dot': colorOf(g) }" @click="group = g">
          <i class="dot" aria-hidden="true"></i>{{ g }}
        </button>
      </div>
      <div class="filter-row">
        <label class="search"><span class="sr-only">검색</span><input v-model.trim="keyword" type="search" placeholder="제목·내용·도서명 검색" /></label>
        <label>정렬
          <select v-model="sort">
            <option value="latest">최신순</option>
            <option value="popular">인기순</option>
            <option value="comments">댓글 많은 순</option>
          </select>
        </label>
      </div>
    </div>
    <div v-if="!posts.length" class="empty panel">
      <p>아직 작성된 독서 노트가 없습니다.</p>
      <RouterLink class="btn primary" :to="{ name: 'ItemsList' }">도서 고르러 가기</RouterLink>
    </div>
    <p v-else-if="!filtered.length" class="empty panel">조건에 맞는 노트가 없습니다.</p>
    <ul v-else class="post-list">
      <li v-for="p in pageItems" :key="p.id"><PostListItem :post="p" /></li>
    </ul>
    <PaginationBar :page="page" :total-pages="totalPages" @change="(p) => (page = p)" />
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import PostListItem from '@/components/posts/PostListItem.vue'
import PaginationBar from '@/components/common/PaginationBar.vue'
import { colorOf } from '@/utils/format'
import { GENRE_GROUPS } from '@/utils/preprocess'

// App 이 내려 주는 게시글
const props = defineProps({ posts: { type: Array, required: true } })
const PAGE_SIZE = 10

const group = ref('')
const keyword = ref('')
const sort = ref('latest')
const page = ref(1)
watch([group, keyword, sort], () => (page.value = 1))

const groupsInPosts = computed(() => GENRE_GROUPS.filter((g) => props.posts.some((p) => p.genreGroup === g)))
const score = (p) => p.likes * 3 + p.comments.length * 2 + p.views
const SORTS = {
  latest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  popular: (a, b) => score(b) - score(a),
  comments: (a, b) => b.comments.length - a.comments.length,
}
const filtered = computed(() => {
  const k = keyword.value.toLowerCase()
  return props.posts
    .filter((p) => (!group.value || p.genreGroup === group.value) && (!k || `${p.title} ${p.content} ${p.itemTitle}`.toLowerCase().includes(k)))
    .toSorted(SORTS[sort.value])
})
const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / PAGE_SIZE)))
const pageItems = computed(() => filtered.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))
</script>
