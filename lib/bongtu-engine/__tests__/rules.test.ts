import { describe, expect, it } from "vitest";
import { buildBongtu } from "../result";
import {
  CORRECTIONS,
  applyAbsent,
  applyPlusOne,
  applyPremiumVenue,
} from "../rules";
import { stepDown } from "../ladder";
import type { AmountSpec } from "../types";

const BASE: AmountSpec = { rec: 10, min: 7, max: 15 };

describe("보정 규칙 순수 함수 — 상수 기준 단언", () => {
  it("호텔·고급 예식장: 하한 +min만, 상한 +max만", () => {
    const r = applyPremiumVenue(BASE);
    expect(r.min - BASE.min).toBe(CORRECTIONS.PREMIUM_ADD_MAN.min);
    expect(r.max - BASE.max).toBe(CORRECTIONS.PREMIUM_ADD_MAN.max);
    expect(r.rec).toBeGreaterThan(BASE.rec);
  });

  it("동반 1인: 기본 추천의 50~100% 가산", () => {
    const r = applyPlusOne(BASE, BASE.rec);
    expect(r.min - BASE.min).toBe(Math.round(BASE.rec * CORRECTIONS.PLUS_ONE_RATIO.min));
    expect(r.max - BASE.max).toBe(Math.round(BASE.rec * CORRECTIONS.PLUS_ONE_RATIO.max));
    expect(r.rec).toBeGreaterThan(BASE.rec);
  });

  it("불참: rec·min·max 각각 한 단계 하향", () => {
    const r = applyAbsent(BASE);
    expect(r).toEqual({
      rec: stepDown(BASE.rec),
      min: stepDown(BASE.min),
      max: stepDown(BASE.max),
    });
  });
});

describe("buildBongtu — 보정 적용/순서", () => {
  it("불참이면 추천이 한 단계 하향되고 ABSENT_STEP_DOWN 근거", () => {
    const attended = buildBongtu({ eventType: "wedding", relation: "close_friend" });
    const absent = buildBongtu({
      eventType: "wedding",
      relation: "close_friend",
      attend: false,
    });
    expect(absent.recommended).toBe(stepDown(attended.recommended as number));
    expect(absent.reasons).toContain("ABSENT_STEP_DOWN");
  });

  it("불참이면 호텔·동반 보정을 무시한다", () => {
    const r = buildBongtu({
      eventType: "wedding",
      relation: "close_friend",
      attend: false,
      premiumVenue: true,
      plusOne: true,
    });
    expect(r.reasons).toContain("ABSENT_STEP_DOWN");
    expect(r.reasons).not.toContain("PREMIUM_VENUE");
    expect(r.reasons).not.toContain("PLUS_ONE");
  });

  it("호텔이면 추천이 오르고 PREMIUM_VENUE 근거", () => {
    const base = buildBongtu({ eventType: "wedding", relation: "close_friend" });
    const hotel = buildBongtu({
      eventType: "wedding",
      relation: "close_friend",
      premiumVenue: true,
    });
    expect(hotel.recommended as number).toBeGreaterThan(base.recommended as number);
    expect(hotel.reasons).toContain("PREMIUM_VENUE");
  });

  it("동반이면 추천이 오르고 PLUS_ONE 근거", () => {
    const base = buildBongtu({ eventType: "wedding", relation: "close_friend" });
    const plus = buildBongtu({
      eventType: "wedding",
      relation: "close_friend",
      plusOne: true,
    });
    expect(plus.recommended as number).toBeGreaterThan(base.recommended as number);
    expect(plus.reasons).toContain("PLUS_ONE");
  });

  it("품앗이면 RECIPROCAL_FIRST 가 근거 맨 앞(최우선)", () => {
    const r = buildBongtu({
      eventType: "wedding",
      relation: "close_friend",
      reciprocal: true,
    });
    expect(r.reasons[0]).toBe("RECIPROCAL_FIRST");
  });

  it("받은 금액이 있으면 그 금액에 맞추고 RECIPROCAL_MATCH", () => {
    const r = buildBongtu({
      eventType: "wedding",
      relation: "close_friend",
      reciprocal: true,
      receivedManwon: 8,
    });
    // 8 → 7(거리 1) < 10(거리 2) → 7 로 스냅. 범위도 그 금액으로 고정.
    expect(r.recommended).toBe(7);
    expect(r.range).toEqual({ min: 7, max: 7 });
    expect(r.reasons[0]).toBe("RECIPROCAL_FIRST");
    expect(r.reasons).toContain("RECIPROCAL_MATCH");
  });

  it("스냅 근거(ODD_SNAP)는 항상 포함", () => {
    const r = buildBongtu({ eventType: "dol", relation: "friend" });
    expect(r.reasons).toContain("ODD_SNAP");
  });
});
