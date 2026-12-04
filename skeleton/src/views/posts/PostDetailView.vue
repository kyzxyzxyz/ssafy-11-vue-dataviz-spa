<template>
  <section>
    <p v-if="!post" class="empty panel">게시글을 찾을 수 없습니다. <RouterLink :to="{ name: 'PostsList' }">목록으로</RouterLink></p>
    <template v-else>
      <nav class="crumbs"><RouterLink :to="{ name: 'PostsList' }">독서 노트</RouterLink> › <span>{{ post.title }}</span></nav>
      <article class="post-detail panel">
        <header>
          <div class="item-tags"><GenreBadge :group="post.genreGroup" /></div>
          <h1>{{ post.title }}</h1>
          <p class="muted">
            {{ post.author }} · {{ fmtDate(post.createdAt) }}
            <template v-if="post.updatedAt !== post.createdAt"> (수정됨)</template> · 조회 {{ post.views }}
          </p>
        </header>
        <div class="post-content">{{ post.content }}</div>

        <!-- F1116 첨부된 차트 -->
        <section v-if="post.attachments?.length" class="attachments">
          <h2>첨부한 차트</h2>
          <figure v-for="(a, i) in post.attachments" :key="i">
            <img :src="a.dataUrl" :alt="a.title" />
            <figcaption>{{ a.title }}</figcaption>
          </figure>
        </section>

        <footer class="post-actions">
          <button class="btn" @click="emit('like-post', post.id)">♥ 좋아요 {{ post.likes }}</button>
          <span class="spacer"></span>
          <RouterLink v-if="item" class="btn ghost" :to="{ name: 'PostWrite', params: { itemId: item.id }, query: { edit: post.id } }">수정</RouterLink>
          <button class="btn ghost danger" @click="remove">삭제</button>
        </footer>
      </article>

      <!-- 참조 도서 -->
      <RouterLink v-if="item" :to="{ name: 'ItemDetail', params: { itemId: item.id } }" class="card-link ref-card">
        <p class="muted small">이 노트가 참조한 도서</p>
        <ItemCard :item="item" compact />
      </RouterLink>

      <!-- 댓글 -->
      <section class="panel comments">
        <h2>댓글 {{ post.comments.length }}</h2>
        <ul v-if="post.comments.length" class="comment-list">
          <li v-for="c in post.comments" :key="c.id">
            <div><strong>{{ c.author }}</strong> <span class="muted small">{{ fmtDate(c.createdAt) }}</span></div>
            <p>{{ c.content }}</p>
            <button class="link-btn small" @click="emit('delete-comment', { postId: post.id, commentId: c.id })">삭제</button>
          </li>
        </ul>
        <p v-else class="muted">첫 댓글을 남겨 보세요.</p>
        <CommentForm @add="(c) => emit('add-comment', { postId: post.id, ...c })" />
      </section>
    </template>
  </section>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import CommentForm from '@/components/comments/CommentForm.vue'
import ItemCard from '@/components/items/ItemCard.vue'
import GenreBadge from '@/components/common/GenreBadge.vue'
import { fmtDate } from '@/utils/format'

// 상태는 props 로 받고, 댓글 작성·좋아요·삭제는 emit 으로 App 에 알린다
const props = defineProps({
  items: { type: Array, required: true },
  posts: { type: Array, required: true },
})
const emit = defineEmits(['add-comment', 'delete-comment', 'like-post', 'view-post', 'delete-post'])
const route = useRoute()

const post = computed(() => props.posts.find((p) => p.id === route.params.postId))
const item = computed(() => props.items.find((i) => i.id === post.value?.itemId))

onMounted(() => post.value && emit('view-post', post.value.id))

function remove() {
  if (confirm('이 노트를 삭제할까요? 삭제하면 되돌릴 수 없습니다.')) emit('delete-post', post.value.id)
}
</script>
