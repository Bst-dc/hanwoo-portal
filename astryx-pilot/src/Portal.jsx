import React from 'react';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { APPS } from './apps.js';
import { Market7d } from './Market7d.jsx';
import { AppIcon, SceneLand } from './AppIcons.jsx';

const today = new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });

const STYLE = import.meta.env.VITE_CARD || 'a';

/* 12-17 카드 배치: 위 4개(업무 앱) · 아래 3개(정보) + 오른쪽 끝 빈칸(앱이 하나 더 생길 자리, 사용자 요청).
   새 앱은 아래 줄 배열 끝에 key 를 넣으면 빈칸에 들어간다. 위 메뉴 순서는 APPS 그대로. */
const CARD_ROWS = [['farm', 'consult', 'kpn', 'analysis'], ['market', 'map', 'chatbot']];

/* 카드 모양 3가지(VITE_CARD): a 색 면 카드 · b 흰 카드+큰 표시 · c 가로 목록 행 */
function AppCard({ app }) {
  const vars = { '--app': app.color, '--app-text': app.text, '--app-on': app.on || '#fff' };
  const common = { label: `${app.title} 열기`, href: app.href, target: '_blank' };
  if (STYLE === 'a') {
    /* 12-15 풍경 그림 카드(샘플 2): 위 = 앱 색 하늘·흰 언덕·해 + 앱 그림, 아래 = 흰 본문(분류·제목·설명·이동) */
    const scene = { ...vars, '--soft': app.soft };
    return (
      <ClickableCard {...common} elevation="none" padding={0}>
        <div className="ca" style={scene}>
          <div className="ca-scene">
            <span className="ca-sun" aria-hidden="true" />
            <SceneLand />
            <AppIcon name={app.key} className="ca-art" />
          </div>
          <div className="ca-body">
            <span className="ca-tag">{app.tag}</span>
            <Heading level={2} size="lg">{app.title}</Heading>
            <Text as="p" color="secondary">{app.desc}</Text>
            <span className="go">{app.go}</span>
          </div>
        </div>
      </ClickableCard>
    );
  }
  if (STYLE === 'b') {
    return (
      <ClickableCard {...common} elevation="med" padding={5}>
        <div className="cb" style={vars}>
          <span className="cb-mark" aria-hidden="true">{app.mark}</span>
          <Heading level={2} size="base">{app.title}</Heading>
          <Text as="p" color="secondary">{app.desc}</Text>
          <span className="cb-go">{app.go}</span>
        </div>
      </ClickableCard>
    );
  }
  return (
    <ClickableCard {...common} elevation="none" padding={3}>
      <div className="cc" style={vars}>
        <span className="cc-mark" aria-hidden="true">{app.mark}</span>
        <div className="cc-text">
          <Heading level={2} size="base">{app.title}</Heading>
          <Text as="p" color="secondary" size="sm">{app.desc}</Text>
        </div>
        <span className="go">{app.go}</span>
      </div>
    </ClickableCard>
  );
}

export function Portal() {
  return (
    <div className={`ui-${STYLE}`}>
      <header className="bar">
        <span className="brand"><span className="mark" aria-hidden="true">한</span>한우 업무 포털</span>
        <nav aria-label="시스템 바로가기">
          {APPS.map((a) => <a key={a.key} href={a.href} target="_blank" rel="noopener noreferrer">{a.short}</a>)}
        </nav>
      </header>
      <main className="wrap">
        <div className="intro">
          <div className="intro-text">
            <Text size="xsm" color="secondary" weight="semibold">한우 업무 포털</Text>
            <Heading level={1} size="3xl">성태 업무 자동화 시스템</Heading>
          </div>
          <Text color="secondary">{today}</Text>
        </div>
        <nav className={`cards cards-${STYLE}`} aria-label="시스템 선택">
          {CARD_ROWS.map((row, ri) => row.map((k) => {
            const a = APPS.find((x) => x.key === k);
            return a && <div key={k} className={`card-slot row-${ri === 0 ? 'top' : 'bottom'}`}><AppCard app={a} /></div>;
          }))}
        </nav>
        <Market7d />
      </main>
    </div>
  );
}
