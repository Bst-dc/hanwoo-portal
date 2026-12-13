// 시스템 바로가기 목록 (원본 index.html 의 카드 5개 + 12-08 이력번호 KPN 조회 + 12-13 한우챗봇)
export const APPS = [
  { key: 'farm', tint: 'blue', mark: '농', title: '시험농장 관리', desc: '개체·사료·재고·원가 관리', href: 'https://testfarm.bst84.win/', go: '들어가기 →', color: '#2A78D6', text: '#1F5FAE' },
  { key: 'consult', tint: 'yellow', mark: '컨', title: '한우 스마트컨설팅', desc: '출하성적 전국 비교와 AI 진단', href: 'https://consulting.bst84.win/', go: '들어가기 →', color: '#F2B705', text: '#8A6300', on: '#161A19' },
  { key: 'analysis', tint: 'red', mark: '분', title: '이용도축 출하성적 이상 농가 분석', desc: '근내지방도 이상 농가 심층분석', href: 'https://analysis.bst84.win/', go: '들어가기 →', color: '#C8372D', text: '#B4321F' },
  { key: 'market', tint: 'green', mark: '시', title: '한우 시세전망', desc: '경락가 추이와 1~24개월 예측', href: 'market/', go: '보기 →', color: '#1E8449', text: '#1A7340' },
  { key: 'map', tint: 'purple', mark: '현', title: '한우 사육 및 질병 발생 현황', desc: '지역별 사육 두수와 가축질병 발생 지역', href: 'https://map.bst84.win/', go: '보기 →', color: '#6B46C1', text: '#5B3AA8' },
  { key: 'kpn', tint: 'teal', mark: 'K', title: '개량(KPN)', desc: '수정이력 조회·송아지 부 추정과 정액 EPD 검색', href: 'https://kpn.bst84.win/', go: '들어가기 →', color: '#0F766E', text: '#0B5F58' },
  { key: 'chatbot', tint: 'orange', mark: '챗', title: '한우챗봇', desc: '내 문서 기반 질의응답 (집 서버, Tailscale 필요)', href: 'http://100.74.177.88:18005/', go: '들어가기 →', color: '#D9730D', text: '#A8570A' },
];
