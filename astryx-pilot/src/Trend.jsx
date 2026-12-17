import React, { useEffect, useRef, useState } from 'react';
import { trendRows, dateLabel, fmt } from './legacy7d.js';

/* 한 달 추이 (12-17 디자인: 샘플 2 — 요약 칸 + 등급별 작은 선 그래프). 계산은 js/hanwoo-7d.js 의 trend()/trendRows() 그대로.
   색: 등급은 순서가 있으므로 초록 한 계열 진→연(1++ → 1+ → 1, dataviz 검사기 ordinal 통과),
   전체 평균은 회색 점선. 글자는 색 대신 본문 잉크, 색은 선·점에만. */
export const SERIES_STYLE = {
  total: { color: '#6B7370', dash: '5 4', name: '전체 평균' },
  '1++': { color: '#0F5A32', name: '1++' },
  '1+': { color: '#2E9A5A', name: '1+' },
  '1': { color: '#6BBE8B', name: '1' },
};

function useWidth() {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    if (!ref.current) return undefined;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

function niceTicks(lo, hi, n = 4) {
  const raw = (hi - lo) / n;
  const mag = 10 ** Math.floor(Math.log10(raw || 1));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((s) => s >= raw) || raw;
  const a = Math.floor(lo / step) * step, b = Math.ceil(hi / step) * step;
  const out = [];
  for (let v = a; v <= b + step / 2; v += step) out.push(v);
  return out;
}

const pct = (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`;

/** 선 그래프 하나. series: [{key, points:[number|null], ...SERIES_STYLE}] · prov: 잠정 날짜 인덱스 집합 */
function LineChart({ series, dates, prov, height = 280, yFmt = fmt, endLabels = true, compact = false, zero = false, tipExtra }) {
  const [ref, W] = useWidth();
  const [hover, setHover] = useState(null);
  const n = dates.length;
  const vals = series.flatMap((s) => s.points.filter((v) => v != null));
  if (!vals.length || n < 2) return <div ref={ref} className="tg-empty">추이를 그릴 시세가 부족합니다.</div>;
  let lo = Math.min(...vals, ...(zero ? [0] : [])), hi = Math.max(...vals, ...(zero ? [0] : []));
  const pad = (hi - lo) * 0.08 || 1; lo -= pad; hi += pad;
  const ticks = niceTicks(lo, hi, compact ? 2 : 4);
  lo = Math.min(lo, ticks[0]); hi = Math.max(hi, ticks[ticks.length - 1]);
  const narrow = W > 0 && W < 520; // 휴대폰: 끝 이름표를 줄이고 날짜는 처음·끝만
  const L = compact ? 8 : (narrow ? 44 : 52), R = endLabels ? (compact ? 8 : (narrow ? 62 : 118)) : 12, T = compact ? 8 : 12, B = 26;
  const X = (i) => L + ((Math.max(W, 200) - L - R) * i) / (n - 1);
  const Y = (v) => T + (height - T - B) * (1 - (v - lo) / (hi - lo));
  // 그 시장만 쉰 날(null)은 건너뛰고 이어 그린다(0으로 떨어뜨리지 않음)
  const path = (pts) => pts.reduce((d, v, i) => (v == null ? d : `${d}${d ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`), '');
  const xTicks = (narrow || compact) && n > 4 ? [0, n - 1] : n <= 8 ? dates.map((_, i) => i) : [0, Math.round((n - 1) / 3), Math.round((2 * (n - 1)) / 3), n - 1];
  // 끝 라벨: 마지막 값 위치에 붙이되 서로 겹치면 아래로 민다
  const ends = series.map((s) => {
    let li = -1; s.points.forEach((v, i) => { if (v != null) li = i; });
    return li < 0 ? null : { s, li, y: Y(s.points[li]) };
  }).filter(Boolean).sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 30) ends[i].y = ends[i - 1].y + 30;

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect(); // 이 사각형은 이미 그림 영역(L~W-R)만 덮는다
    const i = Math.round(((e.clientX - r.left) / r.width) * (n - 1));
    setHover(Math.max(0, Math.min(n - 1, i)));
  };
  const hx = hover != null ? X(hover) : 0;
  return (
    <div ref={ref} className={`tg-chart${compact ? ' compact' : ''}`}>
      {W > 0 && (
        <svg width={W} height={height} role="img" aria-label="경락가 추이 선 그래프">
          {!compact && ticks.map((t) => (
            <g key={t}>
              <line x1={L} x2={W - R + 6} y1={Y(t)} y2={Y(t)} className={`tg-grid${zero && t === 0 ? ' zero' : ''}`} />
              <text x={L - 8} y={Y(t) + 4} textAnchor="end" className="tg-ax">{yFmt(t)}</text>
            </g>
          ))}
          {xTicks.map((i) => (
            <text key={i} x={X(i)} y={height - 6} textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'} className="tg-ax">
              {dateLabel(dates[i]).replace(/\(.\)/, '')}{prov.has(i) ? ' 잠정' : ''}
            </text>
          ))}
          {series.map((s) => (
            <path key={s.key} d={path(s.points)} fill="none" stroke={s.color} strokeWidth="2" strokeDasharray={s.dash || undefined} strokeLinejoin="round" strokeLinecap="round" />
          ))}
          {/* 잠정 구간: 마지막 확정 → 잠정 점은 점선 위에 속 빈 점 */}
          {series.map((s) => s.points.map((v, i) => (v != null && prov.has(i)
            ? <circle key={`${s.key}p${i}`} cx={X(i)} cy={Y(v)} r="4" fill="#fff" stroke={s.color} strokeWidth="2" /> : null)))}
          {ends.map(({ s, li, y }) => (
            <g key={`e${s.key}`}>
              {!prov.has(li) && <circle cx={X(li)} cy={Y(s.points[li])} r="4" fill={s.color} stroke="#fff" strokeWidth="2" />}
              {endLabels && (
                <text x={X(li) + 10} y={y + 4} className="tg-end">
                  <tspan className="tg-end-n">{s.name}</tspan>
                  <tspan x={X(li) + 10} dy="14" className="tg-end-v">{yFmt(s.points[li])}</tspan>
                </text>
              )}
            </g>
          ))}
          {hover != null && (
            <g pointerEvents="none">
              <line x1={hx} x2={hx} y1={T} y2={height - B} className="tg-cross" />
              {series.map((s) => s.points[hover] != null && <circle key={`h${s.key}`} cx={hx} cy={Y(s.points[hover])} r="4.5" fill={s.color} stroke="#fff" strokeWidth="2" />)}
            </g>
          )}
          <rect x={L} y={0} width={Math.max(0, W - L - R)} height={height} fill="transparent"
            onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)} />
        </svg>
      )}
      {hover != null && (
        <div className="tg-tip" style={hx > W / 2 ? { right: Math.max(W - hx + 12, 0) } : { left: Math.min(hx + 12, Math.max(W - 170, 0)) }}>
          <div className="tg-tip-d">{dateLabel(dates[hover])}{prov.has(hover) ? ' · 잠정' : ''}</div>
          {series.map((s) => (
            <div key={s.key} className="tg-tip-r">
              <span className="tg-key" style={{ borderTopColor: s.color, borderTopStyle: s.dash ? 'dashed' : 'solid' }} />
              <b>{s.points[hover] != null ? yFmt(s.points[hover]) : '–'}</b>
              <span className="tg-dim">{s.name}{tipExtra ? tipExtra(s, hover) : ''}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function toSeries(tr) {
  return trendRows(tr).map((r) => ({ key: r.key, ...SERIES_STYLE[r.key === 'total' ? 'total' : r.key.replace(' 등급', '')],
    points: r.points.map((p) => (p ? p.avg : null)), row: r }));
}

/* 요약 칸(한 달 전 → 지금) + 작은 그래프 4개(최저·최고 표시). 세로축이 0원에서 시작하지 않아 면 채우기는 쓰지 않는다 */
function TrendBody({ tr, provSet }) {
  const series = toSeries(tr);
  return (
    <div className="tg tg-2">
      <div className="tg-tiles">
        {series.map((s) => (
          <div className="tg-tile" key={s.key}>
            <span className="tg-tile-l"><span className="tg-key" style={{ borderTopColor: s.color, borderTopStyle: s.dash ? 'dashed' : 'solid' }} />{s.name}</span>
            <b>{fmt(s.row.last)}<small>원</small></b>
            <span className="tg-tile-c">
              <span className={s.row.pct >= 0 ? 'up' : 'down'}>{s.row.pct >= 0 ? '▲' : '▼'}{Math.abs(s.row.pct).toFixed(1)}%</span>
              <span className="tg-dim"> 한 달 전 {fmt(s.row.first)}</span>
            </span>
          </div>
        ))}
      </div>
      <div className="tg-minis">
        {series.map((s) => {
          const v = s.points.filter((x) => x != null);
          return (
            <div className="tg-mini" key={s.key}>
              <div className="tg-mini-h"><span>{s.name}</span><span className="tg-dim">최저 {fmt(Math.min(...v))} · 최고 {fmt(Math.max(...v))}</span></div>
              <LineChart series={[s]} dates={tr.dates} prov={provSet} height={130} compact endLabels={false} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Trend({ tr, provDates }) {
  const provSet = new Set(tr.dates.map((d, i) => (provDates.includes(d) ? i : -1)).filter((i) => i >= 0));
  return (
    <>
      <TrendBody tr={tr} provSet={provSet} />
      <p className="h7d-meta">
        {dateLabel(tr.dates[0])} ~ {dateLabel(tr.dates[tr.dates.length - 1])} 경매일 {tr.dates.length}일 · 등급은 A·B·C 두수 가중평균, 전체는 등외제외 평균(원/kg)
        {provSet.size ? ' · 잠정 = 다봄 실시간 경락' : ''} · 그래프에 대면 그날 값이 나옵니다.
      </p>
    </>
  );
}
