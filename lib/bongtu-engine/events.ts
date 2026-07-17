// 경조사 유형 룰 테이블 + 유형별 허용 관계 목록.
//
// 유머·공유는 결혼·돌·개업만 허용한다. 장례·환갑은 유머/공유 전면 배제
// (장례는 톤 가이드상 무채색·건조, 환갑은 유머 문구 풀 미제작).

import type { EventType, RelationId } from "./types";

/** 유형 메타 — id·라벨·포인트색 키·유머/공유 허용. */
export interface EventTypeMeta {
  id: EventType;
  label: string;
  /** tailwind event.* 포인트색 키. */
  pointColorKey: EventType;
  /** 유머 한 줄 카드 허용(결혼·돌·개업만). */
  allowsHumor: boolean;
  /** 공유 카드 허용(유머와 동일 정책). */
  allowsShare: boolean;
}

export const EVENT_TYPES: readonly EventTypeMeta[] = [
  { id: "wedding", label: "결혼", pointColorKey: "wedding", allowsHumor: true, allowsShare: true },
  { id: "dol", label: "돌잔치", pointColorKey: "dol", allowsHumor: true, allowsShare: true },
  { id: "opening", label: "개업", pointColorKey: "opening", allowsHumor: true, allowsShare: true },
  { id: "hwangap", label: "환갑·칠순", pointColorKey: "hwangap", allowsHumor: false, allowsShare: false },
  { id: "funeral", label: "장례", pointColorKey: "funeral", allowsHumor: false, allowsShare: false },
] as const;

/** 유형별 선택 가능한 관계 밴드(가까움 오름차순). */
export const RELATIONS_BY_TYPE: Record<EventType, readonly RelationId[]> = {
  wedding: ["acquaintance", "friendly", "close_friend", "best_friend", "family"],
  funeral: ["acq_colleague", "close", "relative", "direct"],
  dol: ["acquaintance", "friend", "relative"],
  hwangap: ["acquaintance", "friend", "relative"],
  opening: ["acquaintance", "friend_colleague", "close"],
} as const;

const EVENT_TYPE_IDS = new Set<string>(EVENT_TYPES.map((e) => e.id));

/** 문자열이 유효한 EventType 인지. */
export function isEventType(v: string): v is EventType {
  return EVENT_TYPE_IDS.has(v);
}

/** 유형 메타 조회(없으면 예외). */
export function getEventType(id: EventType): EventTypeMeta {
  const meta = EVENT_TYPES.find((e) => e.id === id);
  if (!meta) throw new Error(`알 수 없는 경조사 유형: ${id}`);
  return meta;
}

/** 유형에서 선택 가능한 관계 목록. */
export function getRelations(type: EventType): readonly RelationId[] {
  return RELATIONS_BY_TYPE[type];
}

/** (유형, 관계) 조합이 유효한지. */
export function isValidRelation(type: EventType, rel: RelationId): boolean {
  return RELATIONS_BY_TYPE[type].includes(rel);
}
