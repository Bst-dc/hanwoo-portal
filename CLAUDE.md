# 한우 업무 포털 (hanwoo-portal) 작업 규칙

모든 답변·문서·커밋 메시지는 한글(커밋 머리말 `feat:` 등은 영어). 상위 규칙은 `/DATA/Documents/work/CLAUDE.md` 를 따른다.

## "로컬로 띄워" 규칙

사용자가 **"로컬로 띄워"** 라고 말하면 아래를 그대로 실행한다. 직접 명령을 조립하지 말고 공통 실행기를 쓴다.

```bash
/DATA/Documents/work/tools/dev_preview/dev_preview.sh portal
```

실행기가 하는 일:
1. 3000·3100 포트를 쓰는 프로세스가 내 계정(BST) 것이면 종료한다. 다른 계정 것이면 건드리지 않고 멈춘다.
2. 개발 서버(3000, 서버 안에서만 열림)와 화면 선택 프록시(3100, Tailscale 주소에만 열림)를 `nohup ... > /tmp/herdr-dev.log`, `/tmp/herdr-stagewise.log` 로 백그라운드 실행한다.
3. 3초 뒤 두 포트가 LISTEN 인지, 앱이 200 으로 응답하는지, 선택 도구가 끼워졌는지, 로그에 오류가 없는지 확인하고 접속 주소를 출력한다.

완료 보고는 실행기의 마지막 줄(접속 주소 또는 실패 사유)을 그대로 전한다. 노트북은 Tailscale 이 켜져 있어야 `http://100.74.177.88:3100` 으로 열린다.

**수정 요청 받는 법:** 사용자가 화면에서 요소를 클릭·드래그로 고르고 "요청문 복사"를 눌러 붙여 넣는다. 요청문의 `선택자`·`HTML` 로 해당 요소를 찾아 고친다. 선택자가 여러 곳에 맞으면 추측하지 말고 되묻는다.

**주의:** 이 도구는 개발 확인용이다. `main` 푸시는 사용자 확인 후에만 한다.

## 화면 구조 (12-07 Astryx 로 교체)

- 운영 화면은 `astryx-pilot/` 의 React + Astryx 소스를 빌드한 결과다. 루트 `index.html` 과 `assets/` 는 **빌드 결과물**이므로 직접 고치지 않는다.
- 고칠 곳: `astryx-pilot/src/` (Portal.jsx 화면 · Market7d.jsx 경락가 표 · portal.css · apps.js 시스템 목록). 계산(날짜·셀 판정·추이)은 `js/hanwoo-7d.js` 를 그대로 가져다 쓴다(기존 테스트 `scripts/test_hanwoo_7d.js` 가 보증).
- 다시 빌드(Node 는 분석앱 가상환경의 nodejs_wheel, npm 은 `node …/nodejs_wheel/lib/node_modules/npm/bin/npm-cli.js`): `cd astryx-pilot && VITE_THEME=neutral VITE_CARD=a VITE_DATA_URL=data/hanwoo_7d.json node node_modules/vite/bin/vite.js build --outDir dist-prod --emptyOutDir` 후 `dist-prod/index.html` 과 `dist-prod/assets/` 를 루트로 복사한다. `node_modules` 는 없으면 `npm install`.
- 옛 화면은 `index-legacy.html` 에 남겨 두었다(되돌릴 때 `index.html` 로 복사).
