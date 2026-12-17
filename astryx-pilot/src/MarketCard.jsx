import React from 'react';
import { AppIcon, SceneLand } from './AppIcons.jsx';
import { dateLabel, FEW_HEAD, fmt } from './legacy7d.js';

/* 경락가 구역 (12-17 디자인: 샘플 1 풍경 띠 + 최근 경매일 열 강조·직전 경매일 대비 ▲▼).
   위 앱 카드와 같은 흰 바탕·1px #E1E6EE·모서리 16px·풍경 띠, 색은 시세전망 카드의 초록.
   계산은 Market7d 가 만든 view(= js/hanwoo-7d.js 결과)를 그대로 쓴다. */

function Seg({ label, items, value, onChange }) {
  return (
    <div className="mk-seg" role="radiogroup" aria-label={label}>
      {items.map((it) => (
        <button key={it.code} type="button" role="radio" aria-checked={value === it.code}
          className={value === it.code ? 'on' : ''} onClick={() => onChange(it.code)}>{it.name}</button>
      ))}
    </div>
  );
}

/* 마지막 경매일과 그 직전 경매일 (선택한 시장·성별에서 값이 있는 날) */
function lastTwo(view) {
  const ds = view.pick.dates.filter((d) => view.rows.some((r) => r.cells[d].kind === 'ok'));
  return [ds[ds.length - 1], ds[ds.length - 2]];
}

function Change({ now, prev }) {
  if (!now || !prev) return null;
  const diff = now - prev;
  if (diff === 0) return <span className="mk-chg flat">–</span>;
  return <span className={`mk-chg ${diff > 0 ? 'up' : 'down'}`}>{diff > 0 ? '▲' : '▼'}{fmt(Math.abs(diff))}</span>;
}

function PriceTable({ view, highlight, showChange }) {
  const [last, prev] = lastTwo(view);
  return (
    <div className="mk-table-wrap">
      <table className="mk-table">
        <thead>
          <tr>
            <th scope="col">등급</th>
            {view.pick.dates.map((d) => (
              <th key={d} scope="col" className={highlight && d === last ? 'hl' : ''}>
                {dateLabel(d)}
                {view.prov && view.prov.includes(d) && (
                  <span className={`mk-badge${view.live && d === view.liveDay ? ' live' : ''}`}>{view.live && d === view.liveDay ? '경매 중' : '잠정'}</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {view.rows.map((r) => (
            <tr key={r.grade} className={r.newQuality ? 'grp' : ''}>
              <th scope="row">{r.grade}</th>
              {view.pick.dates.map((d) => {
                const c = r.cells[d];
                const few = c.kind === 'ok' && c.cnt <= FEW_HEAD ? ' few' : '';
                const p = r.cells[prev];
                return (
                  <td key={d} className={`c-${c.kind}${few}${highlight && d === last ? ' hl' : ''}`}>
                    {c.text}
                    {c.kind === 'ok' && <span className="cnt">({c.cnt})</span>}
                    {showChange && d === last && c.kind === 'ok' && p && p.kind === 'ok' && <Change now={c.amt} prev={p.amt} />}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function MarketCard({ data, sel, setSel, view, gen, todayGen, staleMsg, trendNode, showTrend, setShowTrend }) {
  return (
    <section className="mk" aria-labelledby="h7d-title">
      <div className="mk-scene" aria-hidden="true">
        <span className="ca-sun" />
        <SceneLand />
        <AppIcon name="market" className="mk-art" />
      </div>
      <div className="mk-body">
        <div className="mk-head">
          <div className="mk-titles">
            <span className="mk-tag">시세</span>
            <h2 className="mk-title" id="h7d-title">한우 등급별 경락가</h2>
          </div>
          <span className="mk-src">축산물품질평가원 · 확정 {gen}{todayGen ? ` · 잠정 ${todayGen}` : ''}</span>
        </div>
        <div className="mk-controls">
          <Seg label="도매시장" items={data.markets} value={sel.market} onChange={(v) => setSel({ ...sel, market: v })} />
          <Seg label="성별" items={data.sexes} value={sel.sex} onChange={(v) => setSel({ ...sel, sex: v })} />
        </div>
        {staleMsg && <p className="mk-stale">{staleMsg}</p>}
        <PriceTable view={view} highlight showChange />
        <div className="mk-foot">
          <p className="mk-meta">
            {data.dummy ? '[개발용 가짜 데이터] ' : ''}
            단위 원/kg(결함포함 평균 경락가) · 괄호는 두수 · 흐린 숫자는 {FEW_HEAD}두 이하 거래 · – 거래 없음 · ▲▼ 직전 경매일 대비{view.prov.length ? ' · 잠정 = 다봄 실시간 경락(다음 날 오전 확정값으로 바뀜)' : ''}
          </p>
          <button type="button" className="mk-more" aria-expanded={showTrend} onClick={() => setShowTrend(!showTrend)}>
            {showTrend ? '한 달 추이 닫기 ↑' : '한 달 추이 보기 ↓'}
          </button>
        </div>
        {trendNode}
      </div>
    </section>
  );
}
