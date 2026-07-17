// bongtu-engine 공개 타입 — 경조사비(축의금/조의금) 계산의 입출력 계약.
//
// 프레임워크 무의존 순수 TS. 엔진은 "숫자와 근거 코드"만 다루고, 텍스트(유머/매너
// 팁/근거 문구)는 상위 copy 레이어(Phase 2)에서 ReasonCode 를 렌더한다.

/** 경조사 유형 5종. 디자인 포인트색: 결혼 연분홍·돌 노랑·개업 초록·환갑 금색·장례 무채색. */
export type EventType = "wedding" | "funeral" | "dol" | "hwangap" | "opening";

/**
 * 관계 밴드 id — 전 유형의 관계 옵션 합집합.
 * 유형마다 허용되는 관계가 다르다(RELATIONS_BY_TYPE 참조).
 *  결혼:  acquaintance · friendly · close_friend · best_friend · family
 *  장례:  acq_colleague · close · relative · direct(직계 → 별도 안내)
 *  돌/환갑: acquaintance · friend · relative
 *  개업:  acquaintance · friend_colleague · close
 */
export type RelationId =
  | "acquaintance"
  | "friendly"
  | "close_friend"
  | "best_friend"
  | "family"
  | "acq_colleague"
  | "close"
  | "relative"
  | "friend"
  | "friend_colleague"
  | "direct";

/**
 * 근거 코드 — 어떤 규칙이 적용됐는지의 구조화된 표현. 사람이 읽는 문구는 Phase 2.
 *  BASE_BAND             유형×관계 기본 밴드 적용
 *  PREMIUM_VENUE         참석 + 호텔·고급 예식장 가산(+식대 근거)
 *  ABSENT_STEP_DOWN      불참(마음만) → 한 단계 하향
 *  PLUS_ONE              동반 1인 참석 → 기본의 50~100% 가산
 *  RECIPROCAL_FIRST      품앗이(받은 적 있음) → 받은 금액 기준 안내 최우선
 *  RECIPROCAL_MATCH      받은 금액이 주어져 그 금액에 맞춤
 *  ODD_SNAP             홀수 단위 보정(3·5·7·10·15·20 계열, 4·9 회피)
 *  DIRECT_FAMILY_GUIDANCE 장례 직계 → 금액 대신 별도 안내
 *  OPENING_GIFT_ALT      개업 → 화환·선물 대체 안내
 */
export type ReasonCode =
  | "BASE_BAND"
  | "PREMIUM_VENUE"
  | "ABSENT_STEP_DOWN"
  | "PLUS_ONE"
  | "RECIPROCAL_FIRST"
  | "RECIPROCAL_MATCH"
  | "ODD_SNAP"
  | "DIRECT_FAMILY_GUIDANCE"
  | "OPENING_GIFT_ALT";

/** 금액 스펙(만원 단위). rec=대표 추천, min/max=허용 범위 하/상한. */
export interface AmountSpec {
  rec: number;
  min: number;
  max: number;
}

/** 계산 입력 — 전부 탭 선택값. 개인정보(이름·생년월일) 없음. */
export interface BongtuInput {
  eventType: EventType;
  relation: RelationId;
  /** 참석 여부. 기본 true. false 면 "마음만"(불참). */
  attend?: boolean;
  /** 호텔·고급 예식장 여부(참석 시에만 반영). 기본 false. */
  premiumVenue?: boolean;
  /** 동반 1인 참석 여부(참석 시에만 반영). 기본 false. */
  plusOne?: boolean;
  /** 품앗이(과거에 받은 적 있음). 기본 false. */
  reciprocal?: boolean;
  /** 품앗이 기준 — 과거에 받은 금액(만원). 있으면 이 금액에 맞춤. */
  receivedManwon?: number;
}

/** 별도 안내가 필요한 특수 케이스. */
export type GuidanceCode = "DIRECT_FAMILY" | "OPENING_GIFT_ALT";

/** 계산 결과. */
export interface BongtuResult {
  eventType: EventType;
  relation: RelationId;
  /** 추천 금액(만원). 별도 안내 케이스(장례 직계)면 null. */
  recommended: number | null;
  /** 허용 범위(만원). 별도 안내 케이스면 null. */
  range: { min: number; max: number } | null;
  /** 금액 단위 표기. */
  unit: "만원";
  /** 적용된 근거 코드(우선순위 순, 품앗이면 맨 앞). */
  reasons: ReasonCode[];
  /** 별도 안내 코드(있을 때만). */
  guidance?: GuidanceCode;
  /** 장례 여부 — UI 에서 유머·공유·광고·크로스배너 배제 분기용. */
  isFuneral: boolean;
  /** 유머 한 줄 허용(결혼·돌·개업만). */
  allowsHumor: boolean;
  /** 공유 카드 허용(유머 유형과 동일). */
  allowsShare: boolean;
}
