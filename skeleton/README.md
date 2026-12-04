# 책결 — 도서 데이터 분석과 창작 지원 SPA

> SSAFY 16기 관통 프로젝트 11회차 · "Vue와 데이터 시각화를 활용한 SPA"
>
> 도서 10,000권의 평점·판매량·리뷰를 탐색하고, 차트로 발견한 이야기를 **독서 노트**로 남기는 서비스입니다.
> AI가 시각화 결과를 해석하고(F1117), 노트 작성을 돕습니다(F1118).

---

## 1. 실행 방법

```bash
npm install
cp .env.example .env   # GMS_KEY 에 발급받은 키 입력 (AI 기능용, .env 는 제출하지 않음)
npm run dev            # http://localhost:5173
```

- AI 기능은 Vite 개발 서버의 `/gms` 프록시를 거치므로 `npm run dev` 에서만 동작합니다.
- `GMS_KEY` 가 없어도 AI를 뺀 모든 기능은 동작하며, AI 버튼에는 키가 없다는 안내가 표시됩니다.
- 외부 API(환율, Open Library)는 API Key가 필요 없습니다.

### 기술 스택

Vue 3 (`<script setup>`), Vue Router 4, Axios, Chart.js 4 + vue-chartjs, Apache ECharts 5, diff(jsdiff), Vite 6

---

## 2. 팀 협업 (NF1101)

### 2-1. 브랜치 전략 — Git Flow 간소화

여러 명이 같은 SPA 를 동시에 고치므로, 제출본(`master`)을 항상 실행 가능한 상태로 지키고 기능 단위로 나눠 작업하는 Git Flow 를 프로젝트 규모(1일)에 맞게 줄여 사용합니다.

```
master  ──●────────────────────────●──────── 제출
           \                      /
develop     ●───●───●───●───●───●          통합·테스트
             \     /     \     /
feature/…     ●──●         ●──●            요구사항 단위 작업
```

**브랜치 생성 원칙**
1. `master` 에는 직접 커밋하지 않고, `develop` 이 실행 확인된 시점에만 merge 합니다.
2. 새 작업은 항상 최신 `develop` 에서 브랜치를 만듭니다. (`git switch develop && git pull && git switch -c feature/F1105-items-list`)
3. 브랜치 하나에는 요구사항 하나(또는 밀접한 묶음)만 담아, 리뷰와 되돌리기를 쉽게 합니다.
4. merge 가 끝난 브랜치는 GitLab 에서 삭제합니다.

**Merge Request 규칙**
- 기능 브랜치 → `develop` 은 GitLab Merge Request 로만 합칩니다. 제목은 커밋 규칙과 같은 형식, 본문에 구현 요구사항 번호와 확인 방법을 적습니다.
- 다른 팀원 1명이 화면을 직접 실행해 보고 승인한 뒤 merge 합니다.
- MR 전에 `develop` 을 먼저 받아(`git pull origin develop`) 충돌을 자기 브랜치에서 해결합니다.

**충돌 예방**
- 여러 화면이 함께 쓰는 공통 파일은 담당자를 정해 둡니다: `App.vue`·`router/`(상태·라우팅), `utils/`(전처리·집계), `assets/main.css`(공통 스타일), `components/charts/chartjs.js`·`echartsTheme.js`(차트 공통 설정).
- 공통 파일을 고쳐야 하면 먼저 팀 채널에 알리고, 그 변경만 담은 작은 MR 로 먼저 합칩니다.
- `.env`, `node_modules/`, `dist/` 는 `.gitignore` 로 제외해 각자 환경 차이로 인한 충돌을 막습니다.

**문제 상황 대응**
- 충돌·잘못된 merge·푸시 실수가 생기면 바로 고치기 전에 `git log --graph` 와 `git status` 로 원인을 확인하고, 원인과 해결 방법을 아래 [2-4](#2-4-원칙-점검) 에 기록합니다.
- 공유 브랜치의 기록을 바꾸는 강제 푸시는 원칙적으로 금지하고, 불가피하면 팀원 동의 후 `--force-with-lease` 로만 합니다.

### 2-2. 브랜치별 용도

| 브랜치 | 용도 | 예시 |
|---|---|---|
| `master` | 제출용. 실행 확인된 버전만 존재 | — |
| `develop` | 기능 브랜치를 모아 통합 실행·테스트 | — |
| `feature/<요구사항번호>-<설명>` | 요구사항 단위 기능 개발 | `feature/F1102-preprocess`, `feature/F1105-items-list`, `feature/F1115-dashboard`, `feature/F1118-ai-writing` |
| `fix/<설명>` | 통합 후 발견한 버그 수정 | `fix/chart-jpeg-background` |
| `docs/<설명>` | README·캡처 등 문서 작업 | `docs/readme`, `docs/screenshots` |

### 2-3. 커밋 메시지 규칙

```
<type>(<요구사항번호>): <무엇을 했는지 한 줄 요약>

<필요하면 본문: 왜 바꿨는지, 무엇이 달라지는지>
```

| type | 용도 | 예시 |
|---|---|---|
| `feat` | 새 기능 | `feat(F1105): 도서 목록 페이지네이션 구현` |
| `fix` | 버그 수정 | `fix(F1116): JPEG 저장 시 배경이 검게 나오는 문제 수정` |
| `refactor` | 동작은 같고 구조만 개선 | `refactor(NF1103): 차트 공통 옵션을 chartjs.js 로 분리` |
| `style` | CSS·UI 스타일 | `style: 카드 그리드 반응형 정리` |
| `docs` | 문서 | `docs: README 전처리 방식 정리` |
| `chore` | 설정·패키지 | `chore: echarts 트리 셰이킹 설정` |

- 요약은 한국어, 50자 이내, 마침표 없이 씁니다. 요구사항과 관련 있으면 번호를 꼭 붙여 어떤 요구사항을 위한 커밋인지 드러냅니다.
- **커밋 시점**: 하나의 기능이 화면에서 동작을 확인한 시점(예: 필터가 실제로 목록을 걸러 낼 때). 동작하지 않는 중간 상태는 커밋하지 않고, 하나의 커밋에는 하나의 목적만 담습니다.
- 커밋 작성자 이름은 GitLab 계정의 실명으로 통일합니다. (`git config user.name "이름"`)

### 2-4. 원칙 점검

프로젝트 종료 시점의 GitLab 기록을 기준으로 점검한 결과입니다.

| 원칙 | 결과 | 비고 |
|---|---|---|
| `.env` 등 민감 정보 제외 | ✅ 지킴 | `.env` 는 커밋 기록에 없음, `.env.example` 만 제출 |
| 커밋 type 접두어 사용 | ✅ 지킴 | `feat:`, `docs:` |
| 커밋 메시지에 요구사항 번호 | ⚠ 일부 | 전체 기능을 한 커밋에 담아 메시지에 범위(`F1101~F1119`)로만 표기 |
| 하나의 커밋에 하나의 목적 | ⚠ 지키지 못함 | 기능 구현 전체가 첫 커밋 1개에 포함됨 |
| `feature` 브랜치 → MR → `develop` → `master` | ⚠ 지키지 못함 | 모든 작업을 `master` 에 직접 커밋 |
| 강제 푸시 금지 | ⚠ 1회 예외 | 아래 문제 상황 참고 |

**문제 상황과 원인 분석 — 커밋 작성자 이름 오류와 강제 푸시**
- 상황: 푸시한 커밋 2개의 작성자가 실명이 아닌 `kyzxyzxyz` 로 기록됨.
- 원인: 저장소별 `user.name` 을 설정하지 않아, 다른 용도로 설정해 둔 전역(`--global`) 값이 그대로 쓰임.
- 해결: 저장소에 `git config user.name "최기영"` 을 설정하고, `git rebase --root --exec "git commit --amend --no-edit --reset-author"` 로 두 커밋의 작성자를 고친 뒤 다른 팀원이 아직 받지 않은 것을 확인하고 `git push --force-with-lease` 로 반영.
- 교훈: 저장소를 만들 때 작성자 설정부터 확인하고, 강제 푸시는 원격이 예상한 커밋일 때만 덮어쓰는 `--force-with-lease` 를 사용한다.

**다음 프로젝트에서 개선할 점**
- 시작할 때 `develop` 브랜치와 기능별 `feature` 브랜치를 먼저 만들고, 요구사항 하나가 동작할 때마다 커밋한다.
- MR 리뷰를 거쳐 merge 해 팀원 모두가 서로의 코드를 한 번씩 보게 한다.

**GitLab 커밋 내역**

> 제출 전 GitLab Repository → Commits 화면을 캡처해 `docs/screenshots/commits.png` 로 추가합니다.

---

## 3. 데이터 선택과 구조 분석 (F1101)

### 선택한 데이터셋: `books_publishing` (도서 출판, 10,000건)

**선택 이유**
1. 서비스 주제가 "도서 분석과 창작 지원"이라, 도서 데이터가 게시글(독서 노트)·AI 글쓰기와 자연스럽게 이어집니다.
2. 분류(장르, 출판사), 시간(출간 연도), 지표(평점·정가·판매·리뷰 4종)가 모두 있어 요구사항의 비교·관계·추이·분포 시각화를 모두 다룰 수 있습니다.
3. 장르 표기가 110가지로 지저분해서 **범주값 정리** 전처리를 연습하기 좋습니다.

### 필드 역할

| 역할 | 필드 | 설명 / 활용 |
|---|---|---|
| 식별 | `title`, `author` | 카드·상세 제목, 검색. 제목 중복(동명 도서)이 있어 고유 키는 전처리에서 `id` 부여 |
| 분류 | `genre` → **장르군(7개)** | 1차 분류 기준. 목록 필터, 분류별 비교, 색상 |
| 분류 | `publisher` | 보조 분류 (출판사 TOP 10 비교) |
| 분류 | `price_krw` → **가격대(3구간)** | 수치를 구간으로 나눠 직접 정의한 분류 (저가 <1.5만 / 중가 1.5~2.2만 / 고가 ≥2.2만, 데이터셋 README 기준) |
| 시간 | `publication_year` | 연도별 추이, 대시보드 기간 필터 |
| 지표 | `rating`, `price_krw`, `sales_volume`, `number_of_reviews` | 정렬, 비교·관계·분포 차트 |

> 화면: 인사이트 대시보드 하단 **"데이터 구조 분석 · 전처리 리포트"** 에서 같은 내용을 확인할 수 있습니다.

---

## 4. 데이터 로드와 전처리 (F1102)

`src/utils/preprocess.js` — `App.vue` 가 Axios 로 `public/data/books_publishing.jsonl` 을 받아 `parseJsonl → preprocess → buildReport` 순서로 처리합니다.

### 데이터 상태 점검 결과

| 점검 | 결과 |
|---|---|
| 결측치 | 9개 필드 모두 0건 (0%) |
| 형식 오류 줄 | 0건 |
| 출간 연도 | 1990~2029. **2027~2029년 16건은 미래 연도 → 이상값** |
| 평점 | 2.5~5.0, IQR 기준 이상치 1,039건 (고평점 도서의 긴 꼬리) |
| 판매 부수 | 5만~250만, 중앙값 8만 / Q3 24만 — 오른쪽으로 크게 치우침, IQR 상한 초과 437건 |
| 장르 | 110가지 표기 (`판타지소설`/`판타지 소설`, `인문`/`인문학`, `"에세이, 자기계발"` 복수 장르 등) |
| 중복 | 완전히 같은 행 0건, 같은 제목+저자 325건(출간 연도·출판사가 달라 별개 도서로 판단) |

### 전처리 방식과 이유

| 처리 | 방법 | 이유 |
|---|---|---|
| JSONL 파싱 | 줄 단위 `JSON.parse`, 빈 줄·깨진 줄은 건너뛰고 개수 집계 | 한 줄이 깨져도 나머지 9,999건은 살린다 |
| 식별 결측 | `title` 없는 행 제외, 저자/출판사 없으면 `저자 미상` | 이름 없는 항목은 목록·상세에서 쓸 수 없다 |
| 장르 정규화 | `,` `/` 로 나눔 → 별칭 통일(`판타지 소설→판타지소설`, `인문→인문학`, `코딩·데이터 과학→IT` 등) → 첫 장르를 대표 장르로 → **7개 장르군** 매핑 | 110종으로는 비교 차트가 읽히지 않는다. 110 → 55 세부 장르 → 7 장르군 |
| 미래 출간 연도 | 연도만 `null` 처리, 도서는 유지하고 `flags` 에 기록 | 다른 지표는 정상이므로 행 전체를 지우지 않는다. 연도 추이에서만 제외 |
| 범위 밖 값 | 평점 0~5 밖, 가격 ≤0, 판매/리뷰 음수 → `null` | 물리적으로 불가능한 값 |
| 판매량 이상치 | IQR 상한 초과 437건을 **삭제하지 않고 `isMegaSeller` 표시** | 실제 흥행작(평균 평점 4.48)이라 분석 가치가 크다. 대신 차트는 **로그 축**으로 그려 쏠림을 완화 |
| 파생 필드 | `priceBand`(가격대), `reviewRate`(판매 대비 리뷰), `searchKey`(검색용 소문자 문자열), `id` | 분류·정렬·검색을 매번 계산하지 않도록 |
| 불변 처리 | 항목은 `Object.freeze`, 배열은 `shallowRef` | 10,000건에 깊은 반응형을 걸지 않아 메모리·속도 절약 |

---

## 5. 기능 구현 현황

| 번호 | 요구사항 | 구현 위치 | 내용 |
|---|---|---|---|
| F1101 | 데이터셋 선택·구조 분석 | `utils/preprocess.js`, `components/insights/DataReport.vue` | 필드 역할 정의 + 결측·IQR·상관 리포트 화면(선택) |
| F1102 | 데이터 로드·전처리 | `App.vue`, `utils/preprocess.js` | 위 4장 |
| F1103 | 메인 페이지 | `views/LandingView.vue`, `components/NavBar.vue` | 히어로 + 네비게이션(모든 화면 상단 고정) |
| F1104 | 추가 정보 | `components/landings/*` | 요약 수치, TOP 10(판매/평점/리뷰 전환), 장르군별 대표 이미지·대표작, 인기 노트, 신간 화제작 |
| F1105 | 항목 목록 | `views/items/ItemsListView.vue`, `components/items/ItemCard.vue` | 카드 목록, 페이지당 24권 페이지네이션, 6가지 정렬 |
| F1106 | 분류별 필터링 | 〃 | 장르군 칩 + 세부 장르 + 가격대. 필터 상태를 URL query 에 저장(뒤로 가기·공유 시 유지) |
| F1107 | 항목 검색 | 〃 | 제목·저자·출판사·장르 통합 검색, 띄어쓰기 단위 AND, 200ms 디바운스 |
| F1108 | 항목 상세 | `views/items/ItemDetailView.vue` | 상세 지표, 데이터 점검 경고, 노트 쓰기 버튼, 이 책의 노트, 비슷한 책 |
| F1109 | 항목 상세 시각화 | `charts/ItemPositionChart.vue`, `charts/ItemDistributionChart.vue` | 장르군 내 백분위(Chart.js) + 분포 히스토그램 속 위치 표시(ECharts) |
| F1110 | 게시글 작성 | `views/posts/PostWriteView.vue`, `components/posts/PostForm.vue` | 참조 도서 카드, 입력 검증, 차트 첨부, 수정 모드(`?edit=`) |
| F1111 | 게시글 목록 | `views/posts/PostsListView.vue` | 장르군 필터(선택), 검색, 최신/인기/댓글순, 페이지네이션 |
| F1112 | 게시글 상세 | `views/posts/PostDetailView.vue`, `components/comments/CommentForm.vue` | 본문, 첨부 차트, 좋아요, 조회수, 수정·삭제, 댓글 작성·삭제 |
| F1113 | 분류별 비교 | `charts/CategoryCompareChart.vue` | 장르군/가격대/출판사 TOP10 × 도서 수·평균 평점·판매·리뷰·정가 |
| F1114 | 관계·추이·분포 | `charts/RelationChart.vue`, `TrendChart.vue`, `DistributionChart.vue` | 산점도(축 선택, 상관 계수), 연도별 추이(장르군 누적), 박스플롯 |
| F1115 | 대시보드와 필터 | `views/InsightsView.vue` | 장르군(다중)·출간 연도·정가 상한·최소 평점·메가 베스트셀러 필터 → 요약 수치 5개와 차트 4개 동시 갱신 |
| F1116 | 차트 이미지 저장·첨부 | `components/common/ChartActions.vue` | 모든 차트에 PNG/JPG 다운로드, "노트에 첨부" → 작성 화면에서 최대 3개 선택 → 상세에서 표시 |
| F1117 | AI 시각화 분석 | `components/ai/AiInsightPanel.vue` | 현재 필터의 **집계 요약만** GMS에 전송 → 요약·인사이트 카드·노트 주제 제안 |
| F1118 | AI 글쓰기 지원 | `components/ai/AiWritingAssistant.vue` | 문체 선택 → 대기 화면 → 피드백 목록 + `diffWords` 전후 비교(변경 표시/나란히) → 적용 |
| F1119 | 외부 API 연동 | `components/items/PriceConverter.vue`, `RelatedRealBooks.vue` | 정가 환율 환산(USD/JPY/EUR/CNY), 같은 주제의 실제 도서·표지 |

### 상태 관리 (props / emit)

`App.vue` 가 항목 데이터, 데이터 리포트, 게시글(localStorage), 첨부용 차트(sessionStorage)를 관리합니다.
화면에는 `viewProps(route.name)` 로 **그 화면이 선언한 props만** 내려 주고, 화면은 상태를 직접 고치지 않고
`create-post`, `update-post`, `delete-post`, `like-post`, `view-post`, `add-comment`, `delete-comment`, `clip-chart`, `remove-clip` 이벤트로 App 에 알립니다.

---

## 6. 시각화 설계 (F1113~F1115)

### 라이브러리 선택 이유

| 라이브러리 | 사용한 차트 | 선택 이유 |
|---|---|---|
| **Chart.js** (vue-chartjs) | 분류별 비교 막대, 항목 백분위 막대 | 집계 후 막대 10개 이하의 단순 비교에는 설정이 짧고 가볍다. Vue 컴포넌트(`<Bar>`)로 바로 쓸 수 있고, `toBase64Image` 로 저장이 쉽다 |
| **ECharts** | 산점도, 연도별 추이, 박스플롯, 히스토그램, 상관 히트맵 | 10,000개 점 산점도를 `large` 모드로 끊김 없이 그린다(NF1104). 로그 축, `dataZoom`(기간 확대), 박스플롯·히트맵·`markLine` 을 기본 제공 |

- **공통 설정 재사용(NF1103)**: `charts/chartjs.js`(등록·글꼴·축 색·`baseOptions()`·`barDataset()`·이미지 내보내기), `charts/echartsTheme.js`(축·툴팁·그리드), `charts/EChart.vue`(공통 래퍼, 리사이즈·이미지 내보내기), `utils/format.js`(장르군 색상·숫자 포맷), `utils/aggregate.js`(집계 함수).
- **번들 최적화**: ECharts 는 `echarts/core` 에 쓰는 차트만 등록해 1.25MB → 0.82MB.

### 설계 원칙

- **집계 후 렌더링**: 막대·추이·박스플롯은 `utils/aggregate.js` 로 최대 수십 개 값으로 줄인 뒤 그립니다. 원본 점을 그리는 것은 관계를 보여 줘야 하는 산점도뿐입니다.
- **이중 축을 쓰지 않음**: 단위가 다른 지표(도서 수 vs 평균 평점)는 한 차트에 겹치지 않고 지표 선택 상자로 바꿔 봅니다.
- **색은 정체성**: 장르군마다 색을 고정 순서로 배정해 모든 화면(배지·카드·차트)에서 같은 색을 씁니다. 필터로 장르군이 빠져도 남은 장르군의 색은 바뀌지 않습니다. 색만으로 구분하지 않도록 배지에는 항상 이름을 함께 씁니다.
- **치우친 분포는 로그 축**: 판매 부수·리뷰 수는 5만~250만으로 50배 차이가 나서 로그 축을 씁니다.
- **평점 축은 2.5부터**: 평점은 2.5~5 범위라 0부터 그리면 장르 간 차이가 보이지 않습니다(축 범위는 차트 제목/축에 명시).
- 모든 차트에 툴팁, 막대 차트에는 **표로 보기**를 둡니다.

### 결과 해석과 인사이트 (전체 10,000권 기준)

1. **소설과 경제·자기계발이 판매를 이끈다** — 평균 판매 부수가 소설 29.4만, 경제·자기계발 30.4만으로 다른 장르군(6.7만~12.8만)의 2.5~4배입니다. 평균 평점은 7개 장르군 모두 3.0~3.4로 비슷해서, 장르 간 판매 차이는 평점보다 시장 수요의 차이로 보입니다.
2. **평점과 판매는 함께 움직인다** — 평점–판매 상관 r = 0.58. 평점 4.0 이상 도서(993권)의 평균 판매는 49.4만 부로, 4.0 미만(14.0만 부)의 3.5배입니다. 메가 베스트셀러 437권의 평균 평점은 4.48입니다.
3. **리뷰 수는 판매량의 거울** — 판매–리뷰 r = 0.90으로 가장 강한 상관입니다. 리뷰 수만으로 판매 규모를 꽤 정확히 가늠할 수 있습니다.
4. **싼 책이 더 많이 팔린다** — 저가(1.5만 원 미만) 도서의 평균 판매는 24.7만 부로 중가(16.2만)·고가(11.4만)보다 많습니다(정가–판매 r = −0.19). 평점은 가격대별로 거의 같습니다(3.18~3.26).
5. **책값은 오르고, 평점은 조금씩 내려간다** — 평균 정가는 2010년 15,015원 → 2026년 20,958원으로 올랐습니다(연도–정가 r = 0.44). 2010년 이후 연평균 평점은 3.27 → 3.10 수준으로 완만하게 낮아집니다. 2010년 이전은 연간 도서가 100권 미만이라 평균이 크게 흔들리므로(2009년 평점 3.88) 해석에서 제외했습니다.
6. **IT·기술은 비싸지만 평점이 가장 높다** — 평균 정가 26,326원으로 가장 비싸고, 평균 평점도 3.35로 1위입니다.

> 이 데이터는 교육용 가상 데이터이므로 실제 출판 시장과 다를 수 있습니다.

---

## 7. AI 활용 (F1117, F1118)

- `src/api/gms.js` 의 `chat()` 으로 GMS(`gpt-5-nano`)에 요청하고, 두 기능 모두 `response_format: json_object` 로 받아 화면 구조에 맞게 표시합니다.
- **F1117 AI 시각화 분석**: 원본 10,000건 대신 `summarizeForAi()` 가 만든 집계 요약(장르군·가격대·연도별 평균, 상관 계수, 현재 필터 — 약 3KB)만 보냅니다. 응답은 요약 + 인사이트 카드 3~4개 + 노트 주제 제안으로 표시하고, 보낸 데이터도 펼쳐 볼 수 있습니다. 프롬프트에 "주어진 값만 인용, 상관≠인과" 를 명시했습니다.
- **F1118 AI 글쓰기 지원**: 참조 도서의 실제 지표를 함께 보내 수치 오류를 바로잡게 하고, 글쓴이 의견은 바꾸지 않도록 지시했습니다. 대기 화면(단계별 메시지) → 피드백 목록 → `diff` 패키지의 `diffWords` 로 추가(초록)/삭제(빨강) 표시, "나란히 보기" 전환 → "수정본 적용" 또는 "원문 유지".

## 8. 외부 API (F1119)

| API | 위치 | 선택 이유 |
|---|---|---|
| [ExchangeRate-API (open.er-api.com)](https://www.exchangerate-api.com/docs/free) | 항목 상세 · 해외 독자를 위한 가격 환산 | 데이터에 `price_krw` 가 있어 환율 환산이 자연스럽다. API Key 불필요, CORS 허용. 하루 1회 갱신 값이므로 세션 동안 한 번만 요청(모듈 캐시) |
| [Open Library Search API](https://openlibrary.org/dev/docs/api/search) | 항목 상세 · 한국어로 읽을 수 있는 같은 주제 명작 | 데이터셋 도서는 가상이라 표지·실물 정보가 없다. 한글 장르를 영문 주제어로 바꿔 `language:kor` 로 검색하면 한국어판이 있는 실제 도서와 표지를 얻을 수 있다. API Key 불필요 |

> 처음에는 Google Books API 를 썼으나 Key 없는 요청이 공용 한도 초과(HTTP 429)로 자주 실패해 Open Library 로 바꿨습니다.

## 9. 비기능 요구사항

- **NF1102 API Key 관리**: `GMS_KEY` 는 `.env` 에만 저장(`.gitignore` 에 포함), `.env.example` 만 제출합니다. 외부 API 두 개는 Key가 필요 없는 것으로 골랐습니다.
- **NF1103 컴포넌트 구조**: 차트 8개를 각각 컴포넌트로 분리, 공통 설정은 위 6장 참고.
- **NF1104 데이터 처리**: 집계 후 렌더링, 목록 페이지네이션(24권/10편), 검색 디바운스, `shallowRef` + `Object.freeze`, 산점도는 ECharts `large` 모드, 라우트 지연 로딩(views 를 `import()`).

## 10. 이미지 출처

| 이미지 | 출처 | 라이선스 |
|---|---|---|
| 장르군 대표 이미지 `public/images/genres/*.svg` | 팀이 직접 제작한 SVG 일러스트 | 자체 제작 (제한 없음) |
| 도서 표지 (`BookCover.vue`) | 장르군 색 + 제목으로 코드에서 생성한 SVG | 자체 제작 |
| 게시글 썸네일 | 첨부한 차트 이미지 또는 장르군 대표 이미지 | 자체 제작 |
| 상세 화면 실제 도서 표지 | Open Library Covers API 에서 실시간으로 불러와 표시만 함 (저장·재배포하지 않음) | [Open Library 이용 안내](https://openlibrary.org/dev/docs/api/covers) |

## 11. 폴더 구조

```
src/
├── App.vue                 상태(항목·리포트·게시글·첨부 차트) 관리, props 전달 / emit 처리
├── main.js · router/index.js
├── api/gms.js              GMS 요청
├── utils/
│   ├── preprocess.js       JSONL 파싱, 정규화, 이상값 처리, 점검 리포트
│   ├── aggregate.js        분류·연도별 집계, 박스플롯, 백분위, AI 요약
│   ├── format.js           숫자·날짜 포맷, 장르군 색상·이미지
│   └── samplePosts.js      첫 방문용 예시 게시글
├── views/                  LandingView, InsightsView, items/*, posts/*
└── components/
    ├── NavBar.vue
    ├── landings/           HeroStats, TopBooks, GenreShowcase, PopularPosts, NewReleases
    ├── items/              ItemCard, PriceConverter, RelatedRealBooks
    ├── posts/              PostForm, PostListItem
    ├── comments/           CommentForm
    ├── common/             LoadingSpinner, BookCover, GenreBadge, PaginationBar, ChartActions
    ├── insights/           DataReport
    ├── ai/                 AiInsightPanel, AiWritingAssistant
    └── charts/             chartjs.js, echartsTheme.js, EChart.vue, CategoryCompareChart,
                            RelationChart, TrendChart, DistributionChart, CorrelationHeatmap,
                            ItemPositionChart, ItemDistributionChart
```

## 12. 실행 화면

> 1280px 너비 데스크톱 화면에서 캡처했습니다. (`docs/screenshots/`)

### 메인 페이지 (F1103, F1104)
요약 수치, 판매량·평점·리뷰 TOP 10, 장르군별 대표 이미지와 대표작, 인기 독서 노트, 신간 화제작

![메인 페이지](docs/screenshots/landing.png)

### 도서 목록 · 분류별 필터 · 검색 (F1105, F1106, F1107)
장르군 `과학·환경` 선택 + 검색어 `우주` → 10,000권 중 88권

![도서 목록](docs/screenshots/items.png)

### 도서 상세 · 위치 시각화 · 외부 API (F1108, F1109, F1119)
상세 지표, 환율 환산(ExchangeRate-API), 같은 주제의 실제 도서(Open Library), 장르군 내 백분위(Chart.js)와 분포 속 위치(ECharts)

![도서 상세](docs/screenshots/item-detail.png)

### 인사이트 대시보드 · AI 분석 · 데이터 리포트 (F1101, F1113, F1114, F1115, F1117)
필터 → 요약 수치 5개와 차트 4개 동시 갱신, 집계 결과를 AI가 해석, 결측·IQR·상관 리포트

![인사이트 대시보드](docs/screenshots/insights.png)

### 독서 노트 작성 · 차트 첨부 · AI 글쓰기 (F1110, F1116, F1118)

| AI 피드백 대기 | AI 피드백 결과 (diff) |
|---|---|
| ![AI 대기](docs/screenshots/post-write-ai-wait.png) | ![AI 결과](docs/screenshots/post-write.png) |

### 독서 노트 상세 · 첨부 차트 · 댓글 (F1112, F1116)

![노트 상세](docs/screenshots/post-detail.png)

### 독서 노트 목록 (F1111)

![노트 목록](docs/screenshots/posts.png)

### GitLab 커밋 내역 (NF1101)

> 제출 전 GitLab 의 Repository → Commits 화면을 캡처해 `docs/screenshots/commits.png` 로 추가합니다.

## 13. 개발하며 겪은 문제와 해결

| 문제 | 원인 | 해결 |
|---|---|---|
| 일부 표지 SVG에서 `<circle> r 음수` 오류 | 제목 해시를 `>>>0` 으로 부호 없는 정수로 만든 뒤 `>>`(부호 있는 시프트)를 써서 2³¹ 이상이면 음수가 됨 | `>>>` 로 통일 |
| Chart.js 차트를 JPG 로 저장하면 검은 배경/띠 | 캔버스 배경이 투명 → JPEG 변환 시 검정. 배경 플러그인은 DPR(2배) 캔버스를 다 칠하지 못함 | 흰 캔버스를 새로 만들어 차트 캔버스를 그 위에 그린 뒤 내보내기 |
| 페이지를 옮겨도 스크롤이 중간에 남음 | Vue Router 기본 동작 | `scrollBehavior` 추가 (필터 query 변경 시에는 유지) |
| 외부 도서 API 429 | Google Books Key 없는 요청의 공용 한도 | Open Library 로 교체 |
| 가격대 막대가 고가·저가·중가 순 | 가나다 정렬 | 분류 정의에 `order` 지정 |
| AI 글쓰기가 맞는 내용("판매 1위", "소설 평균보다 싸다")을 근거 없다며 삭제 | AI에 도서 한 권의 지표만 보내 순위·평균을 확인할 방법이 없었음 | 전체 순위와 장르군 평균을 `비교자료`로 함께 보내고, 확인되는 내용은 유지하도록 프롬프트 수정 |

## 14. 배운 점 · 느낀 점

> 팀원별로 작성합니다.

- 팀원 A:
- 팀원 B:
