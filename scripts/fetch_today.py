#!/usr/bin/env python3
"""당일(잠정) 한우 경락가 — 축평원 '다봄' 실시간 화면 자료 → data/hanwoo_today.json

확정값(data/hanwoo_7d.json, 등급판정정보 API)은 경매 다음 날 오전 10시경에야 나온다.
그 사이를 메우려고 다봄(ekapepia.com) 실시간 경락 화면이 쓰는 cow.json 을 받아 같은 모양(fetches)으로 저장한다.
화면은 확정값에 아직 없는 날짜만 '잠정' 열로 붙이고, 다음 날 확정값이 들어오면 자동으로 확정값이 대신한다.

주의
- 공식 오픈 API 가 아니라 웹 화면용 주소다. 모양이 바뀌면 조용히 넘기지 않고 오류로 멈춘다(기존 파일 유지).
- 다봄의 날짜(strAuctDate)는 도축일이다. 경매일 = 도축 다음 날(월요일 경매는 금·토·일 도축)로 본다.
  직전 경매일을 알면 '도축일 ≥ 직전 경매일'이면 오늘 경매로 본다(연휴 뒤 대체 경매 대응, 12-28).
  안 맞으면(아직 오늘 경매 전 = 전날 자료가 떠 있음) 오늘 칸은 pending(대기), 시간표상 경매 없는 날이면 closed.
- 전체 평균(total)은 다봄 priceTot(중량 가중 평균), 두수는 15개 세부등급 두수 합(등외 제외).
- 경매 시간(사용자 제공 12-17 시간표): 음성 10:30~13:40, 고령 10:30~13:00, 부경 화·수 09:00~14:00·목 ~13:00·금 ~12:00·월 없음.

사용: python3 scripts/fetch_today.py            # 받아서 data/hanwoo_today.json 갱신
      python3 scripts/fetch_today.py --dry-run  # 저장하지 않고 요약만
"""
import argparse
import json
import logging
import os
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

URL = "https://www.ekapepia.com/v3/price/auction/realTime/cow.json"
KST = timezone(timedelta(hours=9))
MARKETS = [("0513", "음성"), ("0905", "고령"), ("0202", "부경")]
SEXES = [("025003", "거세"), ("025001", "암소")]
DABOM_SEX = {"025003": "거세", "025001": "암"}
GRADES = [q + y for q in ("1++", "1+", "1", "2", "3") for y in "ABC"]
KEY = {q + y: f"{i}{y.lower()}" for i, q in enumerate(("1++", "1+", "1", "2", "3")) for y in "ABC"}  # 1++A → 0a
# 경매 끝 시각(HHMM). 요일 0=월. None = 그날 경매 없음
END = {"0513": {d: "1340" for d in range(5)}, "0905": {d: "1300" for d in range(5)},
       "0202": {0: None, 1: "1400", 2: "1400", 3: "1300", 4: "1200"}}
OUT = Path(__file__).resolve().parent.parent / "data" / "hanwoo_today.json"
KEEP_DAYS = 4  # 확정값이 들어오기 전 하루 이틀치만 들고 있으면 된다

log = logging.getLogger("fetch_today")


class ShapeError(Exception):
    pass


def slaughter_ok(slaughter, auction, prev_auction=None):
    """도축일 → 이 경매일의 자료인가.
    직전 경매일을 알면: 도축일이 직전 경매일 이후(같은 날 포함)이고 오늘 전이면 오늘 경매.
      직전 경매에 나온 소는 그 전날까지 도축된 소이므로, 연휴(12-28 월: 12-24 목 도축분)도 맞게 잡힌다.
    모르면(자료가 처음일 때): 평일 경매는 전날 도축, 월요일 경매는 금·토·일 도축."""
    if prev_auction is not None:
        return prev_auction <= slaughter < auction
    gap = (auction - slaughter).days
    return gap == 1 or (auction.weekday() == 0 and gap in (2, 3))


def parse(d, market, today, prev_auction=None):
    """cow.json 하나 → 성별별 fetch 2개. today: date(KST), prev_auction: 이 시장의 직전 경매일(date|None)."""
    if not isinstance(d, dict) or "priceList" not in d or "cowAuctList" not in d:
        raise ShapeError(f"{market} 응답 모양이 다름: {list(d)[:5] if isinstance(d, dict) else type(d)}")
    ymd = today.strftime("%Y%m%d")
    wd = today.weekday()
    closed = [{"date": ymd, "market": market, "sex": s, "status": "closed", "grades": None, "total": None} for s, _ in SEXES]
    if wd >= 5:
        return closed
    days = {x.get("strAuctDate") for x in d["cowAuctList"] if x.get("strAuctDate")}
    if len(days) > 1:
        raise ShapeError(f"{market} 도축일이 여러 개: {days}")
    slaughter = None
    if days:
        mm, dd = map(int, days.pop().split("."))
        # 12월에 1.xx 가 오면 내년이 아니라 올해 초가 될 수 없다 — 연말연초 경계 처리
        y = today.year - (1 if mm > today.month else 0)
        slaughter = datetime(y, mm, dd).date()
    if slaughter is None or not slaughter_ok(slaughter, today, prev_auction):
        # 오늘 경매 자료가 아직 없다: 시간표상 경매 없는 날(부경 월요일)이면 휴장, 아니면 대기.
        # 시간표는 여기서만 쓴다 — 연휴 대체 경매처럼 시간표와 달라도 다봄에 오늘 자료가 있으면 위에서 그대로 받는다(12-28)
        if END[market].get(wd) is None:
            return closed
        return [{"date": ymd, "market": market, "sex": s, "status": "pending", "grades": None, "total": None} for s, _ in SEXES]

    rows = {r.get("sexName"): r for r in d["priceList"] if str(r.get("breed")) == "1"}
    out = []
    for sex, _ in SEXES:
        r = rows.get(DABOM_SEX[sex])
        if r is None:
            raise ShapeError(f"{market} {DABOM_SEX[sex]} 행 없음")
        grades = {}
        for g in GRADES:
            amt, cnt = r.get("price" + KEY[g]), r.get("cnt" + KEY[g])
            if amt is None and not cnt:
                grades[g] = None
                continue
            if not isinstance(amt, (int, float)) or not isinstance(cnt, int) or amt <= 0 or cnt <= 0:
                raise ShapeError(f"{market} {sex} {g} 값 이상: {amt} / {cnt}")
            grades[g] = {"amt": round(amt), "cnt": cnt}
        n = sum(v["cnt"] for v in grades.values() if v)
        tot = r.get("priceTot")
        total = {"amt": round(tot), "cnt": n} if n and isinstance(tot, (int, float)) and tot > 0 else None
        # 경매가 있었는데 이 성별 출하가 없으면 closed 대신 ok+빈 칸 → 화면은 '–'
        out.append({"date": ymd, "market": market, "sex": sex, "status": "ok", "grades": grades, "total": total,
                    "slaughter": slaughter.strftime("%Y%m%d")})
    return out


def is_live(market, now):
    end = END[market].get(now.weekday()) if now.weekday() < 5 else None
    return bool(end) and now.strftime("%H%M") < end


def fetch(market):
    body = urllib.parse.urlencode({"searchCondition1": market, "searchCondition2": "1"}).encode()  # 2=1 한우
    req = urllib.request.Request(URL, data=body, headers={
        "User-Agent": "Mozilla/5.0", "X-Requested-With": "XMLHttpRequest",
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode("utf-8"))


def prev_auctions(today, *docs):
    """시장별 직전 경매일: 확정값·지난 잠정값에서 오늘 전 status ok 인 가장 늦은 날."""
    ymd = today.strftime("%Y%m%d")
    out = {}
    for doc in docs:
        for f in (doc or {}).get("fetches", []):
            if f.get("status") == "ok" and f["date"] < ymd and f["date"] > out.get(f["market"], ""):
                out[f["market"]] = f["date"]
    return {m: datetime.strptime(d, "%Y%m%d").date() for m, d in out.items()}


def build(raw_by_market, now, prev=None, fixed=None):
    """시장별 응답 → 저장할 문서. prev 의 지난 날짜 자료는 KEEP_DAYS 안에서 이어 둔다(다음 날 아침 확정 전까지 보이도록)."""
    today = now.date()
    pa = prev_auctions(today, fixed, prev)
    fetches = []
    for m, _ in MARKETS:
        fetches += parse(raw_by_market[m], m, today, pa.get(m))
    ymd = today.strftime("%Y%m%d")
    cut = (today - timedelta(days=KEEP_DAYS)).strftime("%Y%m%d")
    if prev:
        fetches = [f for f in prev.get("fetches", []) if cut <= f["date"] < ymd] + fetches
    live = {m: is_live(m, now) for m, _ in MARKETS}
    return {
        "source": "축산물품질평가원 다봄 실시간 경락(ekapepia.com, 잠정·등외 제외 세부등급)",
        "generatedAt": now.isoformat(timespec="seconds"),
        "today": ymd,
        "live": live,  # 시장별: 지금 경매 진행 중인가(시간표 기준)
        "dates": sorted({f["date"] for f in fetches}),
        "fetches": fetches,
    }


def summary(doc):
    lines = [f"생성 {doc['generatedAt']} · 날짜 {doc['dates']} · 진행중 {[m for m, v in doc['live'].items() if v]}"]
    for f in doc["fetches"]:
        if f["date"] != doc["today"]:
            continue
        g = f["grades"] or {}
        a = g.get("1++A")
        lines.append(f"  {f['market']} {f['sex']} {f['status']:7s} 1++A {a['amt'] if a else '-'}({a['cnt'] if a else 0})"
                     f"  전체 {f['total']['amt'] if f.get('total') else '-'}({f['total']['cnt'] if f.get('total') else 0})"
                     f"  도축 {f.get('slaughter', '-')}")
    return "\n".join(lines)


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args(argv)
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    now = datetime.now(KST)
    try:
        raw = {}
        for m, name in MARKETS:
            raw[m] = fetch(m)
            log.info("%s 받음 (%s)", name, (raw[m].get("avgPrice") or "").strip())
        prev = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else None
        fixed_path = OUT.parent / "hanwoo_7d.json"
        fixed = json.loads(fixed_path.read_text(encoding="utf-8")) if fixed_path.exists() else None
        doc = build(raw, now, prev, fixed)
    except Exception:
        log.exception("당일 시세 실패 — 기존 파일 유지")
        return 1
    print(summary(doc))
    if prev and prev.get("fetches") == doc["fetches"] and prev.get("live") == doc["live"]:
        log.info("값·진행 상태 변화 없음 → 저장 안 함(불필요한 커밋 방지)")
        return 0
    if not a.dry_run:
        tmp = OUT.with_suffix(".tmp")
        tmp.write_text(json.dumps(doc, ensure_ascii=False, indent=1), encoding="utf-8")
        os.replace(tmp, OUT)
        log.info("저장 %s", OUT)
    return 0


if __name__ == "__main__":
    sys.exit(main())
