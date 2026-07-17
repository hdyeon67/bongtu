// 보정 규칙 — 상황 토글에 따라 금액 스펙을 변형하는 순수 함수들.
//
// 각 함수는 {rec,min,max} 를 받아 새 스펙을 반환한다(불변). 적용 순서·조건은
// result.ts 오케스트레이터가 관장한다. 튜닝 수치는 아래 CORRECTIONS 상수에 모은다.

import type { AmountSpec } from "./types";
import { stepDown } from "./ladder";

/** 보정 튜닝 상수(만원 가산 / 비율). */
export const CORRECTIONS = {
  /** 참석 + 호텔·고급 예식장: +3~5만 (2025 평균 식대 8.5만 근거). */
  PREMIUM_ADD_MAN: { min: 3, max: 5 },
  /** 동반 1인 참석: 기본 추천의 50~100% 가산. */
  PLUS_ONE_RATIO: { min: 0.5, max: 1.0 },
} as const;

/** 참석 + 호텔·고급 예식장: 범위 하한 +min만, 상한 +max만, 대표는 중앙 가산. */
export function applyPremiumVenue(spec: AmountSpec): AmountSpec {
  const { min, max } = CORRECTIONS.PREMIUM_ADD_MAN;
  const addRec = Math.round((min + max) / 2);
  return {
    rec: spec.rec + addRec,
    min: spec.min + min,
    max: spec.max + max,
  };
}

/**
 * 동반 1인 참석: 기본 추천(baseRec)의 50~100% 를 가산.
 * 하한 +50%, 상한 +100%, 대표 +75%.
 */
export function applyPlusOne(spec: AmountSpec, baseRec: number): AmountSpec {
  const { min, max } = CORRECTIONS.PLUS_ONE_RATIO;
  const midRatio = (min + max) / 2;
  return {
    rec: spec.rec + Math.round(baseRec * midRatio),
    min: spec.min + Math.round(baseRec * min),
    max: spec.max + Math.round(baseRec * max),
  };
}

/** 불참(마음만): rec·min·max 각각 사다리 한 단계 하향. */
export function applyAbsent(spec: AmountSpec): AmountSpec {
  return {
    rec: stepDown(spec.rec),
    min: stepDown(spec.min),
    max: stepDown(spec.max),
  };
}
