<template>
  <section>
    <p v-if="!item" class="empty panel">항목을 찾을 수 없습니다. <RouterLink :to="{ name: 'ItemsList' }">목록으로</RouterLink></p>
    <template v-else>
      <div class="page-head">
        <h1>{{ editing ? '독서 노트 수정' : '독서 노트 쓰기' }}</h1>
      </div>
      <div class="write-layout">
        <aside>
          <p class="muted small">참조 도서</p>
          <RouterLink :to="{ name: 'ItemDetail', params: { itemId: item.id } }" class="card-link">
            <ItemCard :item="item" />
          </RouterLink>
          <div v-if="clips.length" class="panel clip-tray">
            <p class="small"><strong>담아 둔 차트 {{ clips.length }}개</strong></p>
            <ul>
              <li v-for="c in clips" :key="c.id">
                <span>{{ c.title }}</span>
                <button class="link-btn small" @click="emit('remove-clip', c.id)" :aria-label="`${c.title} 비우기`">비우기</button>
              </li>
            </ul>
          </div>
        </aside>
        <PostForm
          :item="item"
          :clips="clips"
          :initial="editing"
          :submit-label="editing ? '수정 완료' : '등록하기'"
          @submit="save"
          @cancel="router.back()"
        />
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import ItemCard from '@/components/items/ItemCard.vue'
import PostForm from '@/components/posts/PostForm.vue'

// 상태는 props 로 받고, 게시글 저장은 emit 으로 App 에 알린다
const props = defineProps({
  items: { type: Array, required: true },
  posts: { type: Array, required: true },
  clips: { type: Array, default: () => [] },
})
const emit = defineEmits(['create-post', 'update-post', 'remove-clip'])
const route = useRoute()
const router = useRouter()

const item = computed(() => props.items.find((i) => i.id === String(route.params.itemId)))
// ?edit=게시글id 로 들어오면 수정 모드
const editing = computed(() => (route.query.edit ? props.posts.find((p) => p.id === route.query.edit) ?? null : null))

function save(values) {
  if (editing.value) {
    emit('update-post', { postId: editing.value.id, ...values })
    router.push({ name: 'PostDetail', params: { postId: editing.value.id } })
    return
  }
  emit('create-post', {
    ...values,
    itemId: item.value.id,
    itemTitle: item.value.title,
    genreGroup: item.value.genreGroup,
  })
}
</script>
