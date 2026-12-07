import React from 'react';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { APPS } from './apps.js';

const today = new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });

function AppCard({ app }) {
  // 카드 전체가 링크. 윗줄 색과 글자색은 앱마다 다르다(원본 포털과 같은 규칙).
  return (
    <a className="app-link" href={app.href} target="_blank" rel="noopener noreferrer"
       style={{ '--app': app.color, '--app-text': app.text, '--app-on': app.on || '#fff' }}>
      <Card padding={4}>
        <div className="card-head">
          <span className="card-mark" aria-hidden="true">{app.mark}</span>
          <Heading level={2} size="base">{app.title}</Heading>
        </div>
        <Text as="p" color="secondary">{app.desc}</Text>
        <div className="foot"><span className="go">{app.go}</span></div>
      </Card>
    </a>
  );
}

export function Portal() {
  return (
    <>
      <header className="bar">
        <span className="brand"><span className="mark" aria-hidden="true">한</span>한우 업무 포털</span>
        <nav aria-label="시스템 바로가기">
          {APPS.map((a) => <a key={a.key} href={a.href} target="_blank" rel="noopener noreferrer">{a.title.length > 12 ? '출하분석' : a.title}</a>)}
        </nav>
      </header>
      <main className="wrap">
        <div className="intro">
          <Heading level={1} size="3xl">성태 업무 자동화 시스템</Heading>
          <Text color="secondary">{today}</Text>
        </div>
        <nav className="cards" aria-label="시스템 선택">
          {APPS.map((a) => <AppCard key={a.key} app={a} />)}
        </nav>
        <Text as="p" color="secondary" size="xsm">
          시험판입니다. 한우 등급별 경락가 표는 다음 단계에서 옮깁니다. 지금 운영 중인 포털은 그대로입니다.
        </Text>
      </main>
    </>
  );
}
