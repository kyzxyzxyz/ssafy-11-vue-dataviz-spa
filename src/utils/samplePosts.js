// 처음 방문했을 때 게시판이 비어 보이지 않도록 넣는 예시 게시글 (localStorage 에 저장 기록이 없을 때만)
export function samplePosts() {
  const day = 24 * 60 * 60 * 1000
  const at = (d) => new Date(Date.now() - d * day).toISOString()
  return [
    {
      id: 'sample-1',
      itemId: '581',
      itemTitle: '연금술사',
      genreGroup: '소설',
      title: '250만 부 판매, 숫자로 다시 본 「연금술사」',
      content:
        '데이터셋에서 판매 부수 1위인 도서입니다. 정가는 11,000원으로 소설 평균보다 저렴하고, 평점 4.5로 같은 장르군 상위 3% 안에 듭니다.\n\n리뷰 수는 3만 건이 넘지만 판매량 대비 리뷰 비율은 오히려 낮은 편이라, 오래 팔린 스테디셀러의 특징이 보입니다.',
      author: '데이터 큐레이터',
      attachments: [],
      createdAt: at(3),
      updatedAt: at(3),
      views: 42,
      likes: 12,
      comments: [
        { id: 'sample-c1', author: '익명 독자', content: '저가 + 고평점 조합이 판매량을 끌어올린 걸까요?', createdAt: at(2) },
      ],
    },
    {
      id: 'sample-2',
      itemId: '1',
      itemTitle: '마음의 지도 기록',
      genreGroup: '인문·사회',
      title: '심리학 책은 왜 평점이 높을까',
      content:
        '「마음의 지도 기록」은 평점 3.7로 인문·사회 장르군 평균(약 3.1)을 웃돕니다. 대시보드에서 심리학을 골라 보니 평점이 높은 도서일수록 리뷰 수도 많았습니다.',
      author: '책결 운영팀',
      attachments: [],
      createdAt: at(5),
      updatedAt: at(5),
      views: 18,
      likes: 5,
      comments: [],
    },
    {
      id: 'sample-3',
      itemId: '42',
      itemTitle: '예술에 대한 질문',
      genreGroup: '소설',
      title: '2025년 신작 성장소설, 리뷰가 빠르게 쌓이는 중',
      content: '출간 1년 만에 판매 52만 부, 리뷰 1.8만 건. 판매 1부당 리뷰 비율이 소설 평균의 두 배 가까이 됩니다.',
      author: '신간 탐험가',
      attachments: [],
      createdAt: at(1),
      updatedAt: at(1),
      views: 9,
      likes: 3,
      comments: [],
    },
  ]
}
