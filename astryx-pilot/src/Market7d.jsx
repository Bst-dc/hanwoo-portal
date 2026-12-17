import React, { useEffect, useMemo, useState } from 'react';
import { MarketCard } from './MarketCard.jsx';
import { pickDates, cell, indexFetches, trend, trendRows, dateLabel, FEW_HEAD, fmt } from './legacy7d.js';

const DATA_URL = import.meta.env.VITE_DATA_URL || '../../data/hanwoo_7d.json';
// 12-17: 당일(잠정) 시세 — 다봄 실시간 경락(scripts/fetch_today.py). 없거나 실패해도 확정값 표는 그대로 보인다
const TODAY_URL = DATA_URL.replace('hanwoo_7d', 'hanwoo_today');

/* 시작 → 현재: 줄마다 속 빈 동그라미(시작) → 꽉 찬 동그라미(최근) + 변동률 */
function Dumbbell({ tr }) {
  const rows = trendRows(tr);
  if (!rows.length || tr.dates.length < 2) return <p className="h7d-msg">추이를 그릴 시세가 부족합니다.</p>;
  const W = 720, RH = 54, L = 84, R = 90, T = 10, H = T + RH * rows.length + 30;
  const vals = rows.flatMap((r) => [r.first, r.last]);
  let lo = Math.min(...vals) - 800, hi = Math.max(...vals) + 800;
  const step = hi - lo > 9000 ? 2000 : 1000;
  lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
  const X = (v) => L + ((W - L - R) * (v - lo)) / (hi - lo);
  const ticks = [];
  for (let v = lo; v <= hi; v += step) ticks.push(v);
  return (
    <svg className="h7d-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="등급별 한 달 전 대비 현재 가격">
      {ticks.map((v) => (
        <g key={v}>
          <line x1={X(v)} x2={X(v)} y1={T} y2={H - 24} className="grid" />
          <text x={X(v)} y={H - 8} textAnchor="middle" className="ax">{fmt(v)}</text>
        </g>
      ))}
      {rows.map((r, i) => {
        const y = T + i * RH + RH / 2, x1 = X(r.first), x2 = X(r.last), up = r.pct >= 0;
        return (
          <g key={r.key}>
            <text x={L - 10} y={y + 4} textAnchor="end" className="rowlab">{r.label}</text>
            <line x1={x1} x2={x2} y1={y} y2={y} stroke={r.color} strokeWidth="3" opacity="0.5" />
            <circle cx={x1} cy={y} r="6" fill="#fff" stroke={r.color} strokeWidth="2.5"><title>{`${dateLabel(tr.dates[r.fi])} ${fmt(r.first)}원`}</title></circle>
            <circle cx={x2} cy={y} r="7" fill={r.color}><title>{`${dateLabel(tr.dates[r.li])} ${fmt(r.last)}원`}</title></circle>
            <text x={x1} y={y - 13} textAnchor="middle" className="ax">{fmt(r.first)}</text>
            <text x={x2} y={y + 24} textAnchor="middle" className="val">{fmt(r.last)}</text>
            <text x={W - R + 14} y={y + 5} className={`pct ${up ? 'up' : 'down'}`}>{up ? '▲' : '▼'}{Math.abs(r.pct).toFixed(1)}%</text>
          </g>
        );
      })}
    </svg>
  );
}

/* 자세히 보기: 줄마다 작은 선 차트. 점선은 전체 평균 */
function Minis({ tr }) {
  const rows = trendRows(tr);
  if (!rows.length || tr.dates.length < 2) return <p className="h7d-msg">추이를 그릴 시세가 부족합니다.</p>;
  const W = 320, H = 120, L = 6, R = 6, T = 10, B = 18, n = tr.dates.length;
  const tot = tr.total.points;
  return (
    <div className="h7d-minis">
      {rows.map((r) => {
        const ref = r.key === 'total' ? null : tot;
        const vals = r.points.concat(ref || []).filter(Boolean).map((p) => p.avg);
        let lo = Math.min(...vals), hi = Math.max(...vals);
        const pad = (hi - lo) * 0.12 || 500;
        lo -= pad; hi += pad;
        const X = (i) => L + ((W - L - R) * i) / (n - 1);
        const Y = (v) => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
        const path = (a) => a.reduce((d, p, i) => (p ? `${d}${d ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(p.avg).toFixed(1)}` : d), '');
        const up = r.pct >= 0;
        return (
          <div className="h7d-mini" key={r.key}>
            <div className="mt">
              <span>{r.label}{r.key === 'total' ? ' 평균' : ''}</span>
              <span><b>{fmt(r.last)}</b> <span className={`chg ${up ? 'up' : 'down'}`}>{up ? '▲' : '▼'}{Math.abs(r.pct).toFixed(1)}%</span></span>
            </div>
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${r.label} 가격 추이`}>
              {ref && ref.some(Boolean) && <path d={path(ref)} fill="none" stroke="#B9BEBD" strokeWidth="1.5" strokeDasharray="4 3" />}
              <path d={path(r.points)} fill="none" stroke={r.color} strokeWidth="2.5" strokeLinejoin="round" />
              {r.points.map((p, i) => p && (i === r.fi || i === r.li) && <circle key={i} cx={X(i)} cy={Y(p.avg)} r="3.5" fill={r.color} />)}
              <text x={L} y={H - 3} className="ax">{dateLabel(tr.dates[0]).replace(/\(.\)/, '')}</text>
              <text x={W - R} y={H - 3} textAnchor="end" className="ax">{dateLabel(tr.dates[n - 1]).replace(/\(.\)/, '')}</text>
            </svg>
          </div>
        );
      })}
    </div>
  );
}

export function Market7d() {
  const [data, setData] = useState(null);
  const [today, setToday] = useState(null);
  const [error, setError] = useState('');
  const [sel, setSel] = useState(null);
  const [showTrend, setShowTrend] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const now = useMemo(() => Date.now(), []);

  useEffect(() => {
    fetch(DATA_URL, { cache: 'no-cache' })
      .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then((d) => { setData(d); setSel({ market: d.markets[0].code, sex: d.sexes[0].code }); })
      // 실패하면 가짜 숫자 대신 실패했다는 사실만 보여준다
      .catch((e) => setError(e.message));
    fetch(TODAY_URL, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((t) => setToday(t && Array.isArray(t.fetches) ? t : null))
      .catch(() => setToday(null));
  }, []);

  const view = useMemo(() => {
    if (!data || !sel) return null;
    const base = pickDates(data, now);
    // 확정값에 아직 없는 날짜만 잠정 열로 붙인다(경매가 하나라도 있었던 날). 다음 날 확정값이 들어오면 자동으로 빠진다
    const lastFixed = data.dates.filter((d) => d <= base.end).slice(-1)[0] || '';
    const prov = today ? today.dates.filter((d) => d > lastFixed && d > (base.dates.slice(-1)[0] || '')
      && today.fetches.some((f) => f.date === d && f.status === 'ok')) : [];
    const pick = { ...base, dates: base.dates.concat(prov).slice(-7), stale: base.stale && !prov.some((d) => d >= base.end) };
    const idx = indexFetches({ fetches: data.fetches.concat(today ? today.fetches.filter((f) => prov.includes(f.date)) : []) });
    const sexCodes = data.sexes.map((s) => s.code);
    const rows = data.grades.map((g, gi) => ({
      grade: g,
      newQuality: gi > 0 && g.slice(0, -1) !== data.grades[gi - 1].slice(0, -1),
      cells: Object.fromEntries(pick.dates.map((d) => [d, cell(idx, d, sel.market, sel.sex, g, sexCodes)])),
    }));
    const live = !!(today && today.live && today.live[sel.market] && prov.includes(today.today));
    return { pick, rows, prov, live, liveDay: today && today.today, tr: showTrend ? trend(data, now, sel) : null };
  }, [data, today, sel, now, showTrend]);

  const staleMsg = view && view.pick.stale
    ? `${dateLabel(view.pick.end)} 시세가 아직 없습니다(갱신 대기 또는 공휴일). 표는 그 전 경매일까지입니다.` : '';
  const gen = data ? String(data.generatedAt || '').replace('T', ' ').slice(0, 16) : '';
  const todayGen = today && view && view.prov.length ? String(today.generatedAt || '').replace('T', ' ').slice(11, 16) : '';

  if (error) return <p className="h7d-msg">시세를 불러오지 못했습니다. ({error})</p>;
  if (!data || !sel || !view) return <p className="h7d-msg">시세를 불러오는 중입니다…</p>;
  const trendNode = showTrend && view.tr && (
    <div className="h7d-chart-box">
      <div className="mk-scroll"><Dumbbell tr={view.tr} /></div>
      {view.tr.dates.length >= 2 && (
        <p className="h7d-meta">
          {dateLabel(view.tr.dates[0])} ~ {dateLabel(view.tr.dates[view.tr.dates.length - 1])} 경매일 {view.tr.dates.length}일 · 속 빈 동그라미 = 기간 시작, 꽉 찬 동그라미 = 최근 · 등급은 A·B·C 두수 가중평균, 전체는 등외제외 평균(원/kg).
        </p>
      )}
      <button type="button" className="mk-more" aria-expanded={showDetail} onClick={() => setShowDetail(!showDetail)}>
        {showDetail ? '자세히 보기 닫기 ↑' : '등급별 자세히 보기 ↓'}
      </button>
      {showDetail && <div className="h7d-detail"><Minis tr={view.tr} /></div>}
    </div>
  );
  return <MarketCard data={data} sel={sel} setSel={setSel} view={view} gen={gen} todayGen={todayGen} staleMsg={staleMsg}
    trendNode={trendNode} showTrend={showTrend} setShowTrend={setShowTrend} />;
}
