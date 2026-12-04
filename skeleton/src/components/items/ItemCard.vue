<template>
  <article class="item-card" :class="{ compact }">
    <BookCover :item="item" class="item-cover" />
    <div class="item-body">
      <div class="item-tags">
        <GenreBadge :group="item.genreGroup" />
        <span class="tag">{{ item.genres.join(' · ') }}</span>
        <span v-if="item.isMegaSeller" class="tag hot">메가 베스트셀러</span>
      </div>
      <h3 class="item-title">{{ item.title }}</h3>
      <p class="item-meta">{{ item.author }} · {{ item.publisher }} · {{ item.year ?? '연도 미상' }}</p>
      <dl class="item-stats">
        <div><dt>평점</dt><dd><span class="stars" aria-hidden="true">{{ stars(item.rating) }}</span> {{ item.rating ?? '-' }}</dd></div>
        <div><dt>판매</dt><dd>{{ fmtCompact(item.sales) }}부</dd></div>
        <div><dt>리뷰</dt><dd>{{ fmtNumber(item.reviews) }}</dd></div>
        <div><dt>정가</dt><dd>{{ fmtKrw(item.price) }}</dd></div>
      </dl>
    </div>
  </article>
</template>

<script setup>
// 항목 하나를 카드로 보여 준다. 목록(ItemsListView)과 게시글 작성(PostWriteView)에서 함께 쓴다.
import BookCover from '@/components/common/BookCover.vue'
import GenreBadge from '@/components/common/GenreBadge.vue'
import { fmtCompact, fmtKrw, fmtNumber, stars } from '@/utils/format'

defineProps({
  item: { type: Object, required: true },
  compact: { type: Boolean, default: false },
})
</script>
