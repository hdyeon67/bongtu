// 기본 금액 매트릭스 (유형 × 관계 → {rec, min, max} 만원).
//
// ⚠️ 초기값은 참고 자료·관습 기반 초안이다. 출시 전 사용자 최종 검토 필요.
// 조정은 이 상수만 고치면 되도록 전부 여기에 모은다. rec=대표 추천, min/max=보정 전
// 허용 범위. 장례 직계(direct)는 금액 대신 별도 안내이므로 매트릭스에 두지 않는다.

import type { AmountSpec, EventType, RelationId } from "./types";

/** 유형별 (관계 → 금액 스펙). direct 등 별도 안내 관계는 키를 두지 않는다. */
export const BASE_MATRIX: Record<
  EventType,
  Partial<Record<RelationId, AmountSpec>>
> = {
  // 결혼: 지인 5 / 친분 7 / 친한 친구·가까운 동료 10 / 절친 15+ / 가족·친척 20+
  wedding: {
    acquaintance: { rec: 5, min: 5, max: 7 },
    friendly: { rec: 7, min: 5, max: 10 },
    close_friend: { rec: 10, min: 7, max: 15 },
    best_friend: { rec: 15, min: 10, max: 20 },
    family: { rec: 20, min: 15, max: 30 },
  },
  // 장례: 지인·동료 5 / 친한 사이 10 / 가까운 친척 10~30 / 직계 → 별도 안내
  funeral: {
    acq_colleague: { rec: 5, min: 5, max: 7 },
    close: { rec: 10, min: 7, max: 15 },
    relative: { rec: 15, min: 10, max: 30 },
  },
  // 돌잔치: 지인 3~5 / 친구 10 / 친척 10~20
  dol: {
    acquaintance: { rec: 5, min: 3, max: 5 },
    friend: { rec: 10, min: 7, max: 15 },
    relative: { rec: 15, min: 10, max: 20 },
  },
  // 환갑·칠순: 초기값은 돌잔치와 동일. 개별 조정 가능하도록 별도 키로 유지.
  hwangap: {
    acquaintance: { rec: 5, min: 3, max: 5 },
    friend: { rec: 10, min: 7, max: 15 },
    relative: { rec: 15, min: 10, max: 20 },
  },
  // 개업: 3~10 또는 화환·선물 대체(OPENING_GIFT_ALT 안내는 result 에서 부여)
  opening: {
    acquaintance: { rec: 5, min: 3, max: 7 },
    friend_colleague: { rec: 7, min: 5, max: 10 },
    close: { rec: 10, min: 7, max: 15 },
  },
} as const;

/** 별도 안내(금액 없음)로 처리해야 하는 (유형, 관계) 조합. */
export function isGuidanceOnly(type: EventType, rel: RelationId): boolean {
  return type === "funeral" && rel === "direct";
}

/**
 * 기본 금액 스펙 조회. 없는 조합이면 null.
 * (별도 안내 관계이거나, 애초에 유효하지 않은 조합)
 */
export function getBaseSpec(type: EventType, rel: RelationId): AmountSpec | null {
  return BASE_MATRIX[type][rel] ?? null;
}
