// bongtu-engine 배럴 — 축의금/조의금 계산 결정적 로직 진입점.
//
// 유형×관계 금액 매트릭스 위에 보정 규칙(호텔·불참·동반·품앗이)과 홀수 스냅을 얹어
// 추천 금액·범위·근거 코드를 낸다. 프레임워크 무의존 순수 TS, 랜덤/날짜 미참조.

export * from "./types";
export * from "./events";
export * from "./matrix";
export * from "./ladder";
export * from "./rules";
export * from "./result";
