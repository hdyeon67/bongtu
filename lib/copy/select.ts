// 문구 선택 로직 — 엔진 결과(BongtuResult) → 화면에 뿌릴 문구.
//
// 근거 문구는 근거 코드 순서대로(품앗이 최우선) 매핑, 유머·매너 팁은 선택값 시드로
// 결정적 변형을 고른다. AI 호출 없음, 사전 생성 풀에서만 뽑는다.
// ⚠️ 유머는 결혼·돌·개업만(allowsHumor). 장례·환갑은 null.

import type { BongtuResult, ReasonCode } from "@/lib/bongtu-engine";
import { REASON_TEXT } from "./reasons";
import { MANNER_TIPS } from "./tips";
import { HUMOR_LINES, amountBand, type HumorType } from "./humor";
import { deriveIndex, selectionSeed } from "./seed";

/** 인덱스로 배열에서 하나 고르기(안전 범위). */
function at<T>(arr: T[], i: number): T {
  return arr[((i % arr.length) + arr.length) % arr.length];
}

/** 근거 한 줄 — 화면에서 코드로 관련 가이드를 링크하므로 코드를 함께 준다. */
export interface ReasonLine {
  code: ReasonCode;
  text: string;
}

/** 근거 코드 → 근거 문구(우선순위 순, 기본 최대 3줄). */
export function selectReasons(result: BongtuResult, max = 3): ReasonLine[] {
  return result.reasons
    .slice(0, max)
    .map((code) => ({ code, text: REASON_TEXT[code] }));
}

/**
 * 유머 한 줄 — 결혼·돌·개업만. 그 외(장례·환갑)나 금액 없음(직계)이면 null.
 * 금액 구간(band)으로 풀을 고르고, 선택값 시드로 변형을 고른다.
 */
export function selectHumor(result: BongtuResult): string | null {
  if (!result.allowsHumor || result.recommended == null) return null;
  // allowsHumor 는 wedding·dol·opening 에서만 true 이므로 안전한 캐스팅
  const pool = HUMOR_LINES[result.eventType as HumorType][amountBand(result.recommended)];
  return at(pool, deriveIndex(selectionSeed(result), "humor", pool.length));
}

/** 매너 팁 — 유형별 풀에서 선택값 시드로 결정적 선택. */
export function selectMannerTip(result: BongtuResult): string {
  const pool = MANNER_TIPS[result.eventType];
  return at(pool, deriveIndex(selectionSeed(result), "tip", pool.length));
}

export interface ResultCopy {
  /** 근거 문구(2~3줄, 코드 동반). */
  reasons: ReasonLine[];
  /** 유머 한 줄(결혼·돌·개업만, 그 외 null). */
  humor: string | null;
  /** 매너 팁 한 줄. */
  mannerTip: string;
}

/** 결과 → 화면 문구 묶음. */
export function renderResultCopy(result: BongtuResult): ResultCopy {
  return {
    reasons: selectReasons(result),
    humor: selectHumor(result),
    mannerTip: selectMannerTip(result),
  };
}
