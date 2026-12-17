import React, { useEffect, useMemo, useState } from 'react';
import { MarketCard } from './MarketCard.jsx';
import { Trend } from './Trend.jsx';
import { pickDates, cell, indexFetches, trend, dateLabel } from './legacy7d.js';

const DATA_URL = import.meta.env.VITE_DATA_URL || '../../data/hanwoo_7d.json';
// 12-17: 당일(잠정) 시세 — 다봄 실시간 경락(scripts/fetch_today.py). 없거나 실패해도 확정값 표는 그대로 보인다
const TODAY_URL = DATA_URL.replace('hanwoo_7d', 'hanwoo_today');

export function Market7d() {
  const [data, setData] = useState(null);
  const [today, setToday] = useState(null);
  const [error, setError] = useState('');
  const [sel, setSel] = useState(null);
  const [showTrend, setShowTrend] = useState(false);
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
    // 추이에도 잠정 날짜를 넣는다: 확정+잠정을 합친 자료로, 끝 날짜가 마지막 잠정일이 되게 시각을 맞춘다
    let trData = data, trNow = now;
    if (prov.length) {
      const p = prov[prov.length - 1];
      trData = { ...data, dates: data.dates.concat(prov), fetches: data.fetches.concat(today.fetches.filter((f) => prov.includes(f.date))) };
      trNow = Date.parse(`${p.slice(0, 4)}-${p.slice(4, 6)}-${p.slice(6, 8)}T12:00:00+09:00`) + 86400000;
    }
    return { pick, rows, prov, live, liveDay: today && today.today, tr: showTrend ? trend(trData, trNow, sel) : null };
  }, [data, today, sel, now, showTrend]);

  const staleMsg = view && view.pick.stale
    ? `${dateLabel(view.pick.end)} 시세가 아직 없습니다(갱신 대기 또는 공휴일). 표는 그 전 경매일까지입니다.` : '';
  const gen = data ? String(data.generatedAt || '').replace('T', ' ').slice(0, 16) : '';
  const todayGen = today && view && view.prov.length ? String(today.generatedAt || '').replace('T', ' ').slice(11, 16) : '';

  if (error) return <p className="h7d-msg">시세를 불러오지 못했습니다. ({error})</p>;
  if (!data || !sel || !view) return <p className="h7d-msg">시세를 불러오는 중입니다…</p>;
  const trendNode = showTrend && view.tr && (
    <div className="h7d-chart-box"><Trend tr={view.tr} provDates={view.prov} /></div>
  );
  return <MarketCard data={data} sel={sel} setSel={setSel} view={view} gen={gen} todayGen={todayGen} staleMsg={staleMsg}
    trendNode={trendNode} showTrend={showTrend} setShowTrend={setShowTrend} />;
}
