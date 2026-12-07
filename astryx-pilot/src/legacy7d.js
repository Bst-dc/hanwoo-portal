// 운영 중인 ../js/hanwoo-7d.js 의 날짜·셀 판정·추이 계산을 그대로 가져다 쓴다.
// 같은 파일을 쓰므로 계산이 어긋나지 않고, 기존 단위 테스트(scripts/test_hanwoo_7d.js)가 그대로 보증한다.
// 그리는 부분(render*, load)만 React 로 새로 만들었다.
import src from '../../js/hanwoo-7d.js?raw';

const mod = { exports: {} };
new Function('module', src)(mod);

export const { pickDates, cell, indexFetches, trend, trendRows, dateLabel } = mod.exports;
export const FEW_HEAD = 2; // 원본과 같은 값: 이 두수 이하는 흐리게
export const fmt = (n) => Math.round(n).toLocaleString('ko-KR');
