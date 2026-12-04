<template>
  <NavBar :post-count="posts.length" :clip-count="chartClips.length" />
  <main class="container">
    <LoadingSpinner v-if="status === 'loading'" message="도서 10,000권을 불러오는 중..." />
    <div v-else-if="status === 'error'" class="panel error-box">
      <p>데이터를 불러오지 못했습니다: {{ error }}</p>
      <button class="btn" @click="load">다시 시도</button>
    </div>
    <!--
      화면(View)에는 필요한 상태를 props 로 내려 주고, 바꾸는 일은 이벤트로 올려 받는다.
      View 는 받은 상태를 직접 고치지 않고 emit 으로 App 에 알린다.
    -->
    <RouterView v-else v-slot="{ Component, route }">
      <component
        :is="Component"
        :key="route.fullPath.split('?')[0]"
        v-bind="viewProps(route.name)"
        @create-post="createPost"
        @update-post="updatePost"
        @delete-post="deletePost"
        @like-post="likePost"
        @view-post="viewPost"
        @add-comment="addComment"
        @delete-comment="deleteComment"
        @clip-chart="clipChart"
        @remove-clip="removeClip"
      />
    </RouterView>
  </main>
  <footer class="footer">
    <p>
      책결 · 도서 데이터 분석과 창작 지원 서비스 — SSAFY 16기 관통 프로젝트 11회차.
      데이터: books_publishing.jsonl (교육용 가상 데이터 10,000건)
    </p>
  </footer>
</template>

<script setup>
// 앱 전체가 함께 쓰는 상태(항목 데이터, 게시글, 첨부용 차트)를 App 한 곳에서 관리한다.
import { onMounted, ref, shallowRef, watch } from 'vue'
import { RouterView, useRouter } from 'vue-router'
import axios from 'axios'
import NavBar from '@/components/NavBar.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import { buildReport, parseJsonl, preprocess } from '@/utils/preprocess'
import { samplePosts } from '@/utils/samplePosts'

const router = useRouter()

// ---------------------------------------------------------------- 항목 데이터
const items = shallowRef([]) // 약 10,000건은 바뀌지 않으므로 깊은 반응형이 필요 없다
const report = shallowRef(null) // 데이터 상태 점검 결과 (결측치·이상치·상관 관계)
const status = ref('idle') // idle | loading | ready | error
const error = ref('')

async function load() {
  status.value = 'loading'
  try {
    const { data } = await axios.get(`${import.meta.env.BASE_URL}data/books_publishing.jsonl`, {
      responseType: 'text',
      transformResponse: (d) => d, // JSONL 은 JSON 이 아니므로 axios 의 자동 파싱을 끈다
    })
    let broken = 0
    const rows = parseJsonl(data, { onError: (n) => (broken = n) })
    items.value = preprocess(rows)
    report.value = buildReport(rows, items.value, broken)
    status.value = 'ready'
  } catch (e) {
    error.value = e.message
    status.value = 'error'
  }
}
onMounted(load)

// ---------------------------------------------------------------- 게시글·댓글
// 백엔드가 없으므로 localStorage 에 저장해 새로고침 후에도 유지한다.
// 게시글: { id, itemId, itemTitle, genreGroup, title, content, author, attachments: [{ title, dataUrl }],
//          createdAt, updatedAt, views, likes, comments: [{ id, author, content, createdAt }] }
const STORAGE_KEY = '11-pjt.posts'
const stored = localStorage.getItem(STORAGE_KEY)
const posts = ref(stored ? JSON.parse(stored) : samplePosts())
watch(
  posts,
  (v) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(v))
    } catch {
      alert('브라우저 저장 공간이 부족합니다. 첨부 이미지가 큰 게시글을 정리해 주세요.')
    }
  },
  { deep: true, immediate: true },
)

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const findPost = (id) => posts.value.find((p) => p.id === id)

function createPost(post) {
  const now = new Date().toISOString()
  const created = { ...post, id: newId(), createdAt: now, updatedAt: now, views: 0, likes: 0, comments: [] }
  posts.value.unshift(created)
  router.push({ name: 'PostDetail', params: { postId: created.id } })
}

function updatePost({ postId, ...changes }) {
  const post = findPost(postId)
  if (post) Object.assign(post, changes, { updatedAt: new Date().toISOString() })
}

function deletePost(postId) {
  posts.value = posts.value.filter((p) => p.id !== postId)
  router.push({ name: 'PostsList' })
}

function likePost(postId) {
  const post = findPost(postId)
  if (post) post.likes += 1
}

function viewPost(postId) {
  const post = findPost(postId)
  if (post) post.views += 1
}

function addComment({ postId, content, author }) {
  const post = findPost(postId)
  if (!post) return
  post.comments.push({ id: newId(), author: author || '익명 독자', content, createdAt: new Date().toISOString() })
}

function deleteComment({ postId, commentId }) {
  const post = findPost(postId)
  if (post) post.comments = post.comments.filter((c) => c.id !== commentId)
}

// ---------------------------------------------------------------- 첨부용 차트 (F1116)
// 대시보드·항목 상세에서 '게시글에 첨부'로 담은 차트 이미지. 탭을 닫으면 비워진다
const CLIP_KEY = '11-pjt.chart-clips'
const chartClips = ref(JSON.parse(sessionStorage.getItem(CLIP_KEY) ?? '[]'))
watch(chartClips, (v) => sessionStorage.setItem(CLIP_KEY, JSON.stringify(v)), { deep: true })

function clipChart({ title, dataUrl }) {
  chartClips.value.unshift({ id: newId(), title, dataUrl, createdAt: new Date().toISOString() })
  chartClips.value = chartClips.value.slice(0, 6) // 저장 공간을 위해 최근 6개만 보관
}

function removeClip(clipId) {
  chartClips.value = chartClips.value.filter((c) => c.id !== clipId)
}

// ---------------------------------------------------------------- View 별로 내려 줄 props
// 화면이 선언하지 않은 값은 내려 주지 않는다. (선언하지 않은 props 는 HTML 속성으로 붙는다)
function viewProps(name) {
  const i = items.value
  const p = posts.value
  switch (name) {
    case 'ItemsList':
      return { items: i }
    case 'ItemDetail':
      return { items: i, posts: p }
    case 'Insights':
      return { items: i, report: report.value }
    case 'PostsList':
      return { posts: p }
    case 'PostWrite':
      return { items: i, posts: p, clips: chartClips.value }
    default:
      return { items: i, posts: p }
  }
}
</script>
