// 결정적 변형 시드 — 선택값(개인정보 아님) 기반 해시로 문구 변형을 고른다.
//
// saju-core 미사용. FNV-1a 해시를 로컬 구현해, 같은 선택이면 항상 같은 문구가
// 나오도록 한다("시드 기반 변형만 허용"). 이름·생년월일 등 PII 는 쓰지 않는다.

import type { BongtuResult } from "@/lib/bongtu-engine";

/** FNV-1a 32bit 해시. 문자열 → 부호 없는 32bit 정수. */
export function fnv1a(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** 시드 + 용도 태그로 [0, len) 인덱스를 결정적으로 뽑는다. */
export function deriveIndex(seed: number, tag: string, len: number): number {
  if (len <= 0) return 0;
  return fnv1a(`${tag}#${seed}`) % len;
}

/**
 * 결과의 선택값만으로 시드를 만든다(PII 없음).
 * 유형·관계·추천액·근거코드 조합 → 안정적인 변형 축.
 */
export function selectionSeed(result: BongtuResult): number {
  return fnv1a(
    [
      result.eventType,
      result.relation,
      result.recommended ?? "x",
      result.reasons.join(","),
    ].join("|"),
  );
}
