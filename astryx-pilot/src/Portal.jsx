import React from 'react';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { APPS } from './apps.js';
import { Market7d } from './Market7d.jsx';

const today = new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });

const STYLE = import.meta.env.VITE_CARD || 'a';

/* 카드 모양 3가지(VITE_CARD): a 색 면 카드 · b 흰 카드+큰 표시 · c 가로 목록 행 */
function AppCard({ app }) {
  const vars = { '--app': app.color, '--app-text': app.text, '--app-on': app.on || '#fff' };
  const common = { label: `${app.title} 열기`, href: app.href, target: '_blank' };
  if (STYLE === 'a') {
    return (
      <ClickableCard {...common} variant={app.tint} elevation="low" padding={5}>
        <div className="ca" style={vars}>
          <span className="ca-mark" aria-hidden="true">{app.mark}</span>
          <Heading level={2} size="lg">{app.title}</Heading>
          <Text as="p" color="secondary">{app.desc}</Text>
          <span className="go">{app.go}</span>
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
          {APPS.map((a) => <a key={a.key} href={a.href} target="_blank" rel="noopener noreferrer">{a.title.length > 12 ? '출하분석' : a.title}</a>)}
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
          {APPS.map((a) => <AppCard key={a.key} app={a} />)}
        </nav>
        <Market7d />
      </main>
    </div>
  );
}
