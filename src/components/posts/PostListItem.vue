<template>
  <RouterLink :to="{ name: 'PostDetail', params: { postId: post.id } }" class="post-row">
    <img v-if="post.attachments?.length" :src="post.attachments[0].dataUrl" alt="" class="post-thumb" />
    <img v-else :src="groupImage(post.genreGroup)" alt="" class="post-thumb" />
    <div class="post-row-body">
      <div class="item-tags">
        <GenreBadge :group="post.genreGroup" />
        <span class="tag">{{ post.itemTitle }}</span>
        <span v-if="post.attachments?.length" class="tag">📊 차트 {{ post.attachments.length }}</span>
      </div>
      <h3>{{ post.title }}</h3>
      <p class="post-excerpt">{{ post.content.slice(0, 110) }}{{ post.content.length > 110 ? '…' : '' }}</p>
      <p class="muted small">{{ post.author }} · {{ fmtDay(post.createdAt) }} · ♥ {{ post.likes }} · 댓글 {{ post.comments.length }} · 조회 {{ post.views }}</p>
    </div>
  </RouterLink>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import GenreBadge from '@/components/common/GenreBadge.vue'
import { fmtDay, groupImage } from '@/utils/format'

defineProps({ post: { type: Object, required: true } })
</script>
