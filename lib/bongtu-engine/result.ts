// buildBongtu — 엔진 유일 공개 진입점. 입력을 받아 결정적으로 결과를 조립한다.
//
// 파이프라인(스펙 순서 준수):
//  1) 매트릭스 조회 (장례 직계 → 별도 안내 조기 반환)
//  2) 참석/불참 보정 (불참=한 단계 하향, 참석=호텔·동반 가산)
//  3) 품앗이 최우선 (받은 금액 있으면 그 금액에 맞춤)
//  4) 홀수 스냅 + 범위 정합
//  5) 개업 화환·선물 대체 안내
// 랜덤/날짜 미참조 → 같은 입력은 항상 같은 결과.

import type {
  AmountSpec,
  BongtuInput,
  BongtuResult,
  GuidanceCode,
  ReasonCode,
} from "./types";
import { getEventType } from "./events";
import { getBaseSpec, isGuidanceOnly } from "./matrix";
import { applyAbsent, applyPlusOne, applyPremiumVenue } from "./rules";
import { clampRange, snapToLadder } from "./ladder";

export function buildBongtu(input: BongtuInput): BongtuResult {
  const { eventType, relation } = input;
  const meta = getEventType(eventType); // 알 수 없는 유형이면 예외
  const isFuneral = eventType === "funeral";

  // 1. 별도 안내: 장례 직계 — 금액 대신 안내
  if (isGuidanceOnly(eventType, relation)) {
    return {
      eventType,
      relation,
      recommended: null,
      range: null,
      unit: "만원",
      reasons: ["DIRECT_FAMILY_GUIDANCE"],
      guidance: "DIRECT_FAMILY",
      isFuneral,
      allowsHumor: meta.allowsHumor,
      allowsShare: meta.allowsShare,
    };
  }

  const base = getBaseSpec(eventType, relation);
  if (!base) {
    throw new Error(`유효하지 않은 조합: ${eventType} × ${relation}`);
  }

  const attend = input.attend ?? true;
  const premiumVenue = input.premiumVenue ?? false;
  const plusOne = input.plusOne ?? false;
  const reciprocal = input.reciprocal ?? false;

  const reasons: ReasonCode[] = ["BASE_BAND"];
  let spec: AmountSpec = { ...base };

  // 2. 참석/불참
  if (!attend) {
    spec = applyAbsent(spec);
    reasons.push("ABSENT_STEP_DOWN");
  } else {
    if (premiumVenue) {
      spec = applyPremiumVenue(spec);
      reasons.push("PREMIUM_VENUE");
    }
    if (plusOne) {
      spec = applyPlusOne(spec, base.rec);
      reasons.push("PLUS_ONE");
    }
  }

  // 3. 품앗이(최우선). 받은 금액이 있으면 그 금액 기준으로 맞춘다.
  if (reciprocal) {
    reasons.unshift("RECIPROCAL_FIRST");
    const received = input.receivedManwon;
    if (typeof received === "number" && Number.isFinite(received)) {
      const center = snapToLadder(received);
      spec = { rec: center, min: center, max: center };
      reasons.push("RECIPROCAL_MATCH");
    }
  }

  // 4. 홀수 스냅 + 범위 정합
  const { min, rec, max } = clampRange(
    snapToLadder(spec.min),
    snapToLadder(spec.rec),
    snapToLadder(spec.max),
  );
  reasons.push("ODD_SNAP");

  // 5. 개업 대체 안내
  let guidance: GuidanceCode | undefined;
  if (eventType === "opening") {
    reasons.push("OPENING_GIFT_ALT");
    guidance = "OPENING_GIFT_ALT";
  }

  return {
    eventType,
    relation,
    recommended: rec,
    range: { min, max },
    unit: "만원",
    reasons,
    ...(guidance ? { guidance } : {}),
    isFuneral,
    allowsHumor: meta.allowsHumor,
    allowsShare: meta.allowsShare,
  };
}
