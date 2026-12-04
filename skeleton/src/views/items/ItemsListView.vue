<template>
  <section>
    <div class="page-head">
      <h1>도서 탐색</h1>
      <p class="muted">전체 {{ fmtNumber(items.length) }}권 중 <strong>{{ fmtNumber(filtered.length) }}권</strong></p>
    </div>

    <!-- F1106 분류별 필터 · F1107 검색 -->
    <div class="filter-bar panel">
      <div class="chips" role="group" aria-label="장르군 선택">
        <button class="chip" :class="{ on: !query.group }" @click="update({ group: '', genre: '' })">전체</button>
        <button
          v-for="g in GENRE_GROUPS"
          :key="g"
          class="chip"
          :class="{ on: query.group === g }"
          :style="{ '--dot': colorOf(g) }"
          @click="update({ group: g, genre: '' })"
        >
          <i class="dot" aria-hidden="true"></i>{{ g }} <small>{{ fmtNumber(groupCounts[g] ?? 0) }}</small>
        </button>
      </div>
      <div class="filter-row">
        <label class="search">
          <span class="sr-only">검색</span>
          <input
            type="search"
            :value="query.q"
            placeholder="제목·저자·출판사·장르 검색"
            @input="onSearch($event.target.value)"
          />
        </label>
        <label>세부 장르
          <select :value="query.genre" @change="update({ genre: $event.target.value })">
            <option value="">전체</option>
            <option v-for="g in subGenres" :key="g.name" :value="g.name">{{ g.name }} ({{ g.count }})</option>
          </select>
        </label>
        <label>가격대
          <select :value="query.price" @change="update({ price: $event.target.value })">
            <option value="">전체</option>
            <option v-for="b in PRICE_BANDS" :key="b" :value="b">{{ b }}</option>
          </select>
        </label>
        <label>정렬
          <select :value="query.sort" @change="update({ sort: $event.target.value })">
            <option v-for="(s, k) in SORTS" :key="k" :value="k">{{ s.label }}</option>
          </select>
        </label>
        <button v-if="isFiltered" class="btn ghost sm" @click="reset">초기화</button>
      </div>
    </div>

    <p v-if="!filtered.length" class="empty panel">조건에 맞는 도서가 없습니다. 검색어나 필터를 바꿔 보세요.</p>
    <!-- F1105 카드 목록 + 페이지네이션 -->
    <ul v-else class="card-grid">
      <li v-for="item in pageItems" :key="item.id">
        <RouterLink :to="{ name: 'ItemDetail', params: { itemId: item.id } }" class="card-link">
          <ItemCard :item="item" />
        </RouterLink>
      </li>
    </ul>
    <PaginationBar :page="page" :total-pages="totalPages" @change="(p) => update({ page: String(p) }, false)" />
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import ItemCard from '@/components/items/ItemCard.vue'
import PaginationBar from '@/components/common/PaginationBar.vue'
import { GENRE_GROUPS, PRICE_BANDS } from '@/utils/preprocess'
import { colorOf, fmtNumber } from '@/utils/format'

// App 이 내려 주는 항목 데이터
const props = defineProps({ items: { type: Array, required: true } })
const route = useRoute()
const router = useRouter()
const PAGE_SIZE = 24

const SORTS = {
  sales: { label: '판매량 많은 순', fn: (a, b) => (b.sales ?? -1) - (a.sales ?? -1) },
  rating: { label: '평점 높은 순', fn: (a, b) => (b.rating ?? -1) - (a.rating ?? -1) || (b.reviews ?? 0) - (a.reviews ?? 0) },
  reviews: { label: '리뷰 많은 순', fn: (a, b) => (b.reviews ?? -1) - (a.reviews ?? -1) },
  year: { label: '최신 출간 순', fn: (a, b) => (b.year ?? 0) - (a.year ?? 0) || (b.sales ?? 0) - (a.sales ?? 0) },
  priceLow: { label: '정가 낮은 순', fn: (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity) },
  title: { label: '제목 가나다 순', fn: (a, b) => a.title.localeCompare(b.title, 'ko') },
}

// 필터 상태는 주소(query)에 둔다 → 상세에 갔다가 뒤로 와도 그대로, 링크로 공유 가능
const query = computed(() => ({
  group: route.query.group ?? '',
  genre: route.query.genre ?? '',
  price: route.query.price ?? '',
  q: route.query.q ?? '',
  sort: SORTS[route.query.sort] ? route.query.sort : 'sales',
  page: Number(route.query.page) || 1,
}))
const isFiltered = computed(() => query.value.group || query.value.genre || query.value.price || query.value.q)

function update(changes, resetPage = true) {
  const next = { ...route.query, ...changes }
  if (resetPage) delete next.page
  Object.keys(next).forEach((k) => (next[k] === '' || next[k] == null) && delete next[k])
  router.replace({ query: next })
  if (!resetPage) window.scrollTo({ top: 0, behavior: 'smooth' })
}
const reset = () => router.replace({ query: {} })

// 검색어는 입력이 잠시 멈췄을 때 반영 (10,000건 필터링을 키 입력마다 하지 않도록)
let timer
const onSearch = (v) => {
  clearTimeout(timer)
  timer = setTimeout(() => update({ q: v.trim() }), 200)
}

const groupCounts = computed(() => {
  const c = {}
  props.items.forEach((i) => (c[i.genreGroup] = (c[i.genreGroup] ?? 0) + 1))
  return c
})

const subGenres = computed(() => {
  const c = new Map()
  props.items
    .filter((i) => !query.value.group || i.genreGroup === query.value.group)
    .forEach((i) => i.genres.forEach((g) => c.set(g, (c.get(g) ?? 0) + 1)))
  return [...c].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count)
})

const filtered = computed(() => {
  const { group, genre, price, q, sort } = query.value
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  return props.items
    .filter(
      (i) =>
        (!group || i.genreGroup === group) &&
        (!genre || i.genres.includes(genre)) &&
        (!price || i.priceBand === price) &&
        words.every((w) => i.searchKey.includes(w)),
    )
    .sort(SORTS[sort].fn)
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / PAGE_SIZE)))
const page = computed(() => Math.min(query.value.page, totalPages.value))
const pageItems = computed(() => filtered.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))
</script>
