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
          :facts="facts"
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
import { groupStats } from '@/utils/aggregate'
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

// AI 글쓰기(F1118)가 본문의 수치를 검증할 수 있도록 순위·장르군 평균을 함께 넘긴다
const facts = computed(() => {
  const i = item.value
  if (!i) return null
  const rank = (key) => (i[key] == null ? null : props.items.filter((x) => (x[key] ?? -Infinity) > i[key]).length + 1)
  const g = groupStats(props.items.filter((x) => x.genreGroup === i.genreGroup), () => 'g')[0]
  return {
    전체도서수: props.items.length,
    판매순위: rank('sales'),
    평점순위: rank('rating'),
    리뷰순위: rank('reviews'),
    장르군: i.genreGroup,
    장르군도서수: g.count,
    장르군평균: { 평점: Math.round(g.rating * 100) / 100, 판매부수: Math.round(g.sales), 리뷰수: Math.round(g.reviews), 정가: Math.round(g.price) },
  }
})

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
