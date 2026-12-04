<template>
  <section>
    <p v-if="!item" class="empty panel">항목을 찾을 수 없습니다. <RouterLink :to="{ name: 'ItemsList' }">목록으로</RouterLink></p>
    <template v-else>
      <nav class="crumbs">
        <RouterLink :to="{ name: 'ItemsList' }">도서 탐색</RouterLink> ›
        <RouterLink :to="{ name: 'ItemsList', query: { group: item.genreGroup } }">{{ item.genreGroup }}</RouterLink> ›
        <span>{{ item.title }}</span>
      </nav>

      <!-- F1108 상세 정보 -->
      <article class="detail panel">
        <BookCover :item="item" class="detail-cover" />
        <div class="detail-body">
          <div class="item-tags">
            <GenreBadge :group="item.genreGroup" />
            <span v-for="g in item.genres" :key="g" class="tag">{{ g }}</span>
            <span v-if="item.isMegaSeller" class="tag hot">메가 베스트셀러</span>
          </div>
          <h1>{{ item.title }}</h1>
          <p class="detail-meta">{{ item.author }} 지음 · {{ item.publisher }} · {{ item.year ?? '출간 연도 미상' }}</p>
          <dl class="kpis">
            <div class="kpi"><dt>평점</dt><dd><span class="stars" aria-hidden="true">{{ stars(item.rating) }}</span> {{ item.rating ?? '-' }}</dd></div>
            <div class="kpi"><dt>판매 부수</dt><dd>{{ fmtNumber(item.sales) }}부</dd></div>
            <div class="kpi"><dt>리뷰 수</dt><dd>{{ fmtNumber(item.reviews) }}건</dd></div>
            <div class="kpi"><dt>정가</dt><dd>{{ fmtKrw(item.price) }}</dd></div>
            <div class="kpi"><dt>가격대</dt><dd>{{ item.priceBand ?? '-' }}</dd></div>
            <div class="kpi"><dt>판매 1천 부당 리뷰</dt><dd>{{ item.reviewRate == null ? '-' : (item.reviewRate * 1000).toFixed(1) }}건</dd></div>
          </dl>
          <p v-if="item.flags.length" class="notice">⚠ 데이터 점검: {{ item.flags.join(', ') }} — 해당 값은 분석에서 제외했습니다.</p>
          <div class="detail-actions">
            <RouterLink class="btn primary" :to="{ name: 'PostWrite', params: { itemId: item.id } }">✎ 이 책으로 독서 노트 쓰기</RouterLink>
            <RouterLink class="btn" :to="{ name: 'ItemsList', query: { q: item.author } }">저자의 다른 책</RouterLink>
          </div>
        </div>
      </article>

      <!-- F1119 외부 API: 환율 환산 · 실제 도서 검색 -->
      <div class="grid-2">
        <PriceConverter :price="item.price" />
        <RelatedRealBooks :item="item" />
      </div>

      <!-- F1109 분류 내 위치 시각화 -->
      <h2 class="section-title">{{ item.genreGroup }} 안에서 이 책은?</h2>
      <div class="grid-2">
        <ItemPositionChart :item="item" :items="items" @clip="emit('clip-chart', $event)" />
        <ItemDistributionChart :item="item" :items="items" @clip="emit('clip-chart', $event)" />
      </div>

      <div class="grid-2">
        <section class="section">
          <div class="section-head">
            <h2>이 책의 독서 노트 ({{ relatedPosts.length }})</h2>
          </div>
          <p v-if="!relatedPosts.length" class="empty">아직 노트가 없습니다. 첫 번째 노트를 남겨 보세요.</p>
          <ul v-else class="post-mini-list">
            <li v-for="p in relatedPosts" :key="p.id">
              <RouterLink :to="{ name: 'PostDetail', params: { postId: p.id } }">
                <span class="post-mini-title">{{ p.title }}</span>
                <span class="muted small">{{ p.author }} · {{ fmtDay(p.createdAt) }} · ♥ {{ p.likes }}</span>
              </RouterLink>
            </li>
          </ul>
        </section>
        <section class="section">
          <div class="section-head"><h2>비슷한 책</h2><span class="muted small">같은 세부 장르 · 평점 높은 순</span></div>
          <ul class="post-mini-list">
            <li v-for="s in similar" :key="s.id">
              <RouterLink :to="{ name: 'ItemDetail', params: { itemId: s.id } }">
                <span class="post-mini-title">{{ s.title }}</span>
                <span class="muted small">{{ s.author }} · ★ {{ s.rating }} · {{ fmtCompact(s.sales) }}부</span>
              </RouterLink>
            </li>
          </ul>
        </section>
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import BookCover from '@/components/common/BookCover.vue'
import GenreBadge from '@/components/common/GenreBadge.vue'
import ItemPositionChart from '@/components/charts/ItemPositionChart.vue'
import ItemDistributionChart from '@/components/charts/ItemDistributionChart.vue'
import PriceConverter from '@/components/items/PriceConverter.vue'
import RelatedRealBooks from '@/components/items/RelatedRealBooks.vue'
import { fmtCompact, fmtDay, fmtKrw, fmtNumber, stars } from '@/utils/format'

const props = defineProps({
  items: { type: Array, required: true },
  posts: { type: Array, required: true },
})
const emit = defineEmits(['clip-chart'])
const route = useRoute()

// :itemId 는 문자열이고, 전처리에서 붙인 id 도 문자열이다
const item = computed(() => props.items.find((i) => i.id === String(route.params.itemId)))

const relatedPosts = computed(() => props.posts.filter((p) => p.itemId === item.value?.id))

const similar = computed(() =>
  props.items
    .filter((i) => i.id !== item.value.id && i.genre === item.value.genre)
    .toSorted((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || (b.reviews ?? 0) - (a.reviews ?? 0))
    .slice(0, 5),
)
</script>
