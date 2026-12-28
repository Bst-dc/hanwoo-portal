"""fetch_today 소량 시험: python3 scripts/test_fetch_today.py (12-17 다봄 응답 2개를 그대로 씀)"""
import json, sys
from datetime import date, datetime
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import fetch_today as ft

FX = Path(__file__).parent / "fixtures"
eum = json.loads((FX / "dabom_cow_0513_20261217.json").read_text(encoding="utf-8"))
goryeong = json.loads((FX / "dabom_cow_0905_20261217.json").read_text(encoding="utf-8"))
n = 0
def ok(c, msg):
    global n; assert c, msg; n += 1

# 1) 도축 12.16 자료를 12-17(목)에 받으면 오늘 경매값
fs = {f["sex"]: f for f in ft.parse(eum, "0513", date(2026, 12, 17))}
ok(fs["025003"]["status"] == "ok" and fs["025003"]["date"] == "20261217", "목요일 정상")
ok(fs["025003"]["grades"]["1++A"] == {"amt": 28643, "cnt": 88}, "거세 1++A 값")
ok(fs["025001"]["grades"]["1++A"] == {"amt": 28881, "cnt": 11}, "암소 1++A 값")
ok(fs["025003"]["total"] == {"amt": 24005, "cnt": 653}, "전체 = priceTot, 두수 = 세부등급 합")
ok(all(len(f["grades"]) == 15 for f in fs.values()), "15등급")
# 2) 고령 거세는 등외 1두가 있다 → 두수에서 빠져야 함 (cntTot 54, 세부등급 53)
g = {f["sex"]: f for f in ft.parse(goryeong, "0905", date(2026, 12, 17))}
ok(g["025003"]["total"]["cnt"] == 53, "등외 제외 두수")
ok(sum(1 for v in g["025001"]["grades"].values() if v) == 1, "암소 1두만")
# 3) 다음 날(12-18 금) 아침, 아직 전날 자료가 떠 있으면 대기
ok(all(f["status"] == "pending" for f in ft.parse(eum, "0513", date(2026, 12, 18))), "전날 자료는 오늘 값이 아님")
# 4) 월요일 경매는 금·토·일 도축 허용, 부경은 월요일 휴장
ok(ft.slaughter_ok(date(2026, 12, 18), date(2026, 12, 21)) and ft.slaughter_ok(date(2026, 12, 20), date(2026, 12, 21)), "월요일 규칙")
ok(not ft.slaughter_ok(date(2026, 12, 16), date(2026, 12, 18)), "이틀 전 도축은 아님(평일)")
ok(all(f["status"] == "closed" for f in ft.parse(eum, "0202", date(2026, 12, 21))), "부경 월요일 휴장")
ok(all(f["status"] == "closed" for f in ft.parse(eum, "0513", date(2026, 12, 19))), "토요일 휴장")
# 5) 연말연초: 1월 2일에 도축 12.31 → 전년도
jan = json.loads(json.dumps(eum)); [x.update(strAuctDate="12.31") for x in jan["cowAuctList"]]
ok(ft.parse(jan, "0513", date(2027, 1, 1))[0]["slaughter"] == "20261231", "연말 경계")
# 5-1) 12-28 연휴 뒤: 월요일 경매에 목요일(12-24) 도축분 — 직전 경매일(12-24)을 알면 오늘 것으로 받는다
hol = json.loads(json.dumps(eum)); [x.update(strAuctDate="12.24") for x in hol["cowAuctList"]]
ok(ft.parse(hol, "0513", date(2026, 12, 28), date(2026, 12, 24))[0]["status"] == "ok", "연휴 뒤 대체 경매")
ok(ft.parse(hol, "0513", date(2026, 12, 28))[0]["status"] == "pending", "직전 경매일을 모르면 옛 규칙(금~일 도축만)")
ok(ft.parse(hol, "0202", date(2026, 12, 28), date(2026, 12, 24))[0]["status"] == "ok", "부경 월요일이라도 오늘 자료가 있으면 받는다")
ok(ft.parse(eum, "0513", date(2026, 12, 18), date(2026, 12, 17))[0]["status"] == "pending", "목요일 도축(12-16)분은 12-17 경매 것 → 12-18 오늘 아님")
ok(ft.parse(eum, "0202", date(2026, 12, 21), date(2026, 12, 18))[0]["status"] == "closed", "부경 월요일, 오늘 자료 없으면 휴장")
ok(ft.prev_auctions(date(2026, 12, 28), {"fetches": [{"date": "20261224", "market": "0513", "status": "ok"},
   {"date": "20261225", "market": "0513", "status": "closed"}]}) == {"0513": date(2026, 12, 24)}, "직전 경매일 = ok 인 가장 늦은 날")

# 6) 모양이 바뀌면 조용히 넘기지 않음
for bad in ({}, {"priceList": [], "cowAuctList": eum["cowAuctList"]}):
    try: ft.parse(bad, "0513", date(2026, 12, 17)); ok(False, "오류가 나야 함")
    except ft.ShapeError: n += 1
# 7) 진행 중 판정·이전 날짜 이어 두기
ok(ft.is_live("0513", datetime(2026, 12, 18, 11, 0, tzinfo=ft.KST)) and not ft.is_live("0202", datetime(2026, 12, 18, 12, 30, tzinfo=ft.KST)), "시간표")
doc1 = ft.build({"0513": eum, "0905": goryeong, "0202": eum}, datetime(2026, 12, 17, 14, 0, tzinfo=ft.KST))
doc2 = ft.build({"0513": eum, "0905": goryeong, "0202": eum}, datetime(2026, 12, 18, 9, 0, tzinfo=ft.KST), doc1)
ok(doc2["dates"] == ["20261217", "20261218"], "전날 잠정값은 남기고 오늘은 대기")
ok(sum(f["status"] == "ok" for f in doc2["fetches"] if f["date"] == "20261217") == 6, "전날 6건 유지")
print(f"시험 통과 {n}건")
