import React from 'react';

/* 12-15 포털 카드 그림: 앱마다 하는 일을 보여 주는 직접 그린 선 그림(64×64).
   선 = currentColor(앱 진한 색), 면 = var(--fill)(흰색). 외부 그림·아이콘 글꼴은 쓰지 않는다. 시안: _mockup/samples4.html 2번 */
const S = { stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' };
const F = 'var(--fill)';

const DRAW = {
  // 시험농장: 축사
  farm: (
    <>
      <path d="M8 30 L32 12 L56 30 V54 H8 Z" fill={F} stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M24 54 V38 H40 V54 M24 38 L40 54 M40 38 L24 54" {...S} strokeWidth="2" />
      <path d="M27 24 H37" {...S} strokeWidth="2.4" />
      <path d="M4 32 L32 10 L60 32" {...S} strokeWidth="2.4" />
    </>
  ),
  // 스마트컨설팅: 점검표
  consult: (
    <>
      <rect x="14" y="10" width="36" height="46" rx="5" fill={F} stroke="currentColor" strokeWidth="2.4" />
      <rect x="24" y="6" width="16" height="9" rx="3" fill="#fff" stroke="currentColor" strokeWidth="2.2" />
      <path d="M21 26 l3 3 l6 -6 M21 38 l3 3 l6 -6" {...S} strokeWidth="2.4" />
      <path d="M34 27 H43 M34 39 H43 M21 49 H43" {...S} strokeWidth="2.2" />
    </>
  ),
  // 출하분석: 막대그래프 + 돋보기
  analysis: (
    <>
      <path d="M8 54 H56" {...S} strokeWidth="2.4" />
      <rect x="11" y="34" width="8" height="20" rx="2" fill={F} stroke="currentColor" strokeWidth="2.2" />
      <rect x="23" y="24" width="8" height="30" rx="2" fill={F} stroke="currentColor" strokeWidth="2.2" />
      <rect x="35" y="40" width="8" height="14" rx="2" fill="currentColor" opacity=".9" />
      <circle cx="44" cy="20" r="10" fill="#fff" stroke="currentColor" strokeWidth="2.6" />
      <path d="M51 27 L58 34" {...S} strokeWidth="3.2" />
      <path d="M40 20 h8" {...S} strokeWidth="2.2" />
    </>
  ),
  // 시세전망: 오르는 선 그래프 + 원
  market: (
    <>
      <rect x="8" y="10" width="48" height="44" rx="6" fill={F} stroke="currentColor" strokeWidth="2.4" />
      <path d="M14 44 L24 34 L32 39 L44 24 L50 27" {...S} strokeWidth="2.6" />
      <circle cx="44" cy="24" r="3" fill="currentColor" />
      <path d="M14 48 H50" stroke="currentColor" strokeWidth="1.6" strokeDasharray="3 3" opacity=".6" />
      <text x="17" y="24" fontSize="11" fontWeight="700" fill="currentColor" fontFamily="sans-serif">₩</text>
    </>
  ),
  // 사육·질병 현황: 접힌 지도 + 핀
  map: (
    <>
      <path d="M6 16 L22 10 L42 16 L58 10 V48 L42 54 L22 48 L6 54 Z" fill={F} stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M22 10 V48 M42 16 V54" stroke="currentColor" strokeWidth="2" opacity=".7" />
      <path d="M32 40 C24 31 24 27 24 25 a8 8 0 0 1 16 0 c0 2 0 6 -8 15 Z" fill="currentColor" />
      <circle cx="32" cy="25" r="3" fill="#fff" />
    </>
  ),
  // 개량KPN: 유전 나선
  kpn: (
    <>
      <circle cx="32" cy="32" r="24" fill={F} stroke="currentColor" strokeWidth="2.4" />
      <path d="M24 14 C40 24 24 40 40 50 M40 14 C24 24 40 40 24 50" {...S} strokeWidth="2.6" />
      <path d="M27 20 H37 M27 32 H37 M27 44 H37" {...S} strokeWidth="2" opacity=".75" />
    </>
  ),
  // 한우챗봇: 말풍선
  chatbot: (
    <>
      <path d="M8 14 a6 6 0 0 1 6 -6 H44 a6 6 0 0 1 6 6 V28 a6 6 0 0 1 -6 6 H22 L13 41 V34 a6 6 0 0 1 -5 -6 Z" fill={F} stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M30 40 H50 a6 6 0 0 1 6 6 V50 a6 6 0 0 1 -6 6 H46 V61 L39 56 H30 a6 6 0 0 1 -6 -6 V46 a6 6 0 0 1 6 -6 Z" fill="currentColor" opacity=".85" />
      <circle cx="20" cy="21" r="2.6" fill="currentColor" />
      <circle cx="29" cy="21" r="2.6" fill="currentColor" />
      <circle cx="38" cy="21" r="2.6" fill="currentColor" />
    </>
  ),
};

export function AppIcon({ name, className }) {
  const body = DRAW[name];
  if (!body) return null;
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      {body}
    </svg>
  );
}

/* 장면 아래 흰 언덕 두 겹 (카드 폭에 맞춰 늘어남) */
export function SceneLand() {
  return (
    <svg className="ca-land" viewBox="0 0 240 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M0 34 C40 18 80 20 120 32 C160 44 200 22 240 28 V60 H0Z" fill="#fff" opacity=".45" />
      <path d="M0 46 C50 34 90 40 130 48 C170 56 210 40 240 44 V60 H0Z" fill="#fff" opacity=".8" />
    </svg>
  );
}
