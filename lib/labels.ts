// UI 라벨 — 유형 부제·관계명. 엔진(프레임워크 무의존)과 분리된 표시 문자열.
//
// 관계 라벨은 유형마다 뉘앙스가 달라 유형별로 둔다. 랜딩·결과 양쪽에서 재사용.

import type { EventType, RelationId } from "@/lib/bongtu-engine";
import { EVENT } from "@/lib/config/brand";

/** 유형별 포인트 색(hex) — 결혼 연분홍·돌 노랑·개업 초록·환갑 금색·장례 무채색.
 *  값은 lib/config/brand.ts 단일 출처(예전엔 여기와 tailwind 두 곳에 각각 적혀 있었다). */
export const EVENT_COLOR: Record<EventType, string> = EVENT;

/** 유형 버튼 아래 짧은 부제. */
export const EVENT_SUBTITLE: Record<EventType, string> = {
  wedding: "결혼식 축의금",
  funeral: "장례식 조의금",
  dol: "돌잔치 축하금",
  hwangap: "환갑·칠순 축하금",
  opening: "개업 축하",
};

/** 유형별 관계 라벨. */
export const RELATION_LABELS: Record<
  EventType,
  Partial<Record<RelationId, string>>
> = {
  wedding: {
    acquaintance: "지인 (그냥 아는 사이)",
    friendly: "친분 있는 사이",
    close_friend: "친한 친구·가까운 동료",
    best_friend: "절친",
    family: "가족·친척",
  },
  funeral: {
    acq_colleague: "지인·동료",
    close: "친한 사이",
    relative: "가까운 친척",
    direct: "직계 가족",
  },
  dol: {
    acquaintance: "지인",
    friend: "친구",
    relative: "친척",
  },
  hwangap: {
    acquaintance: "지인",
    friend: "친구",
    relative: "친척",
  },
  opening: {
    acquaintance: "지인",
    friend_colleague: "친구·동료",
    close: "친한 사이",
  },
};

/** (유형, 관계) → 라벨. 없으면 관계 id 그대로. */
export function relationLabel(type: EventType, rel: RelationId): string {
  return RELATION_LABELS[type][rel] ?? rel;
}

/** 관계 기준선 스케일용 짧은 라벨(축에 들어가야 하므로 최대 5자 내외). */
export const RELATION_SHORT: Record<
  EventType,
  Partial<Record<RelationId, string>>
> = {
  wedding: {
    acquaintance: "지인",
    friendly: "친분",
    close_friend: "친한 친구",
    best_friend: "절친",
    family: "가족·친척",
  },
  funeral: {
    acq_colleague: "지인·동료",
    close: "친한 사이",
    relative: "가까운 친척",
    direct: "직계",
  },
  dol: { acquaintance: "지인", friend: "친구", relative: "친척" },
  hwangap: { acquaintance: "지인", friend: "친구", relative: "친척" },
  opening: { acquaintance: "지인", friend_colleague: "친구·동료", close: "친한 사이" },
};

/** (유형, 관계) → 짧은 라벨. 없으면 일반 라벨로 폴백. */
export function relationShort(type: EventType, rel: RelationId): string {
  return RELATION_SHORT[type][rel] ?? relationLabel(type, rel);
}
