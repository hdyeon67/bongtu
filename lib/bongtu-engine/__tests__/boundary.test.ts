import { describe, expect, it } from "vitest";
import { buildBongtu } from "../result";
import { EVENT_TYPES, getRelations, getEventType } from "../events";
import { isGuidanceOnly } from "../matrix";

describe("매트릭스 정합 — 모든 유효 조합", () => {
  it("모든 (유형, 관계) 조합이 예외 없이 결과를 낸다", () => {
    for (const meta of EVENT_TYPES) {
      for (const relation of getRelations(meta.id)) {
        expect(() => buildBongtu({ eventType: meta.id, relation })).not.toThrow();
      }
    }
  });

  it("숫자 결과 조합은 recommended·range 가 유효하다", () => {
    for (const meta of EVENT_TYPES) {
      for (const relation of getRelations(meta.id)) {
        if (isGuidanceOnly(meta.id, relation)) continue;
        const r = buildBongtu({ eventType: meta.id, relation });
        expect(r.recommended).not.toBeNull();
        expect(r.range).not.toBeNull();
      }
    }
  });
});

describe("장례 직계 — 별도 안내", () => {
  it("recommended·range 는 null, guidance 는 DIRECT_FAMILY", () => {
    const r = buildBongtu({ eventType: "funeral", relation: "direct" });
    expect(r.recommended).toBeNull();
    expect(r.range).toBeNull();
    expect(r.guidance).toBe("DIRECT_FAMILY");
    expect(r.reasons).toContain("DIRECT_FAMILY_GUIDANCE");
  });
});

describe("유형별 유머·공유·장례 플래그", () => {
  it("결혼·돌·개업만 유머·공유 허용, 장례·환갑은 배제", () => {
    const humor: Record<string, boolean> = {
      wedding: true,
      dol: true,
      opening: true,
      hwangap: false,
      funeral: false,
    };
    for (const meta of EVENT_TYPES) {
      expect(meta.allowsHumor).toBe(humor[meta.id]);
      expect(meta.allowsShare).toBe(humor[meta.id]);
    }
  });

  it("장례 결과는 isFuneral=true, allowsShare=false", () => {
    const r = buildBongtu({ eventType: "funeral", relation: "close" });
    expect(r.isFuneral).toBe(true);
    expect(r.allowsShare).toBe(false);
    expect(r.allowsHumor).toBe(false);
  });

  it("결혼 결과는 isFuneral=false, allowsHumor=true", () => {
    const r = buildBongtu({ eventType: "wedding", relation: "close_friend" });
    expect(r.isFuneral).toBe(false);
    expect(r.allowsHumor).toBe(true);
  });
});

describe("개업 — 화환·선물 대체 안내", () => {
  it("개업 결과는 OPENING_GIFT_ALT 근거·guidance 포함", () => {
    const r = buildBongtu({ eventType: "opening", relation: "acquaintance" });
    expect(r.reasons).toContain("OPENING_GIFT_ALT");
    expect(r.guidance).toBe("OPENING_GIFT_ALT");
  });
});

describe("골든 앵커값 — 회귀 방지", () => {
  it("결혼·친한 친구 기본 → 10만, 범위 7~15", () => {
    const r = buildBongtu({ eventType: "wedding", relation: "close_friend" });
    expect(r.recommended).toBe(10);
    expect(r.range).toEqual({ min: 7, max: 15 });
  });

  it("결혼·친한 친구 + 호텔 → 15만, 범위 10~20", () => {
    const r = buildBongtu({
      eventType: "wedding",
      relation: "close_friend",
      premiumVenue: true,
    });
    expect(r.recommended).toBe(15);
    expect(r.range).toEqual({ min: 10, max: 20 });
  });

  it("결혼·지인 기본 → 5만, 범위 5~7", () => {
    const r = buildBongtu({ eventType: "wedding", relation: "acquaintance" });
    expect(r.recommended).toBe(5);
    expect(r.range).toEqual({ min: 5, max: 7 });
  });

  it("결혼·가족 기본 → 20만, 범위 15~30", () => {
    const r = buildBongtu({ eventType: "wedding", relation: "family" });
    expect(r.recommended).toBe(20);
    expect(r.range).toEqual({ min: 15, max: 30 });
  });

  it("돌잔치·지인 기본 → 5만, 범위 3~5", () => {
    const r = buildBongtu({ eventType: "dol", relation: "acquaintance" });
    expect(r.recommended).toBe(5);
    expect(r.range).toEqual({ min: 3, max: 5 });
  });

  it("장례·가까운 친척 기본 → 15만, 범위 10~30", () => {
    const r = buildBongtu({ eventType: "funeral", relation: "relative" });
    expect(r.recommended).toBe(15);
    expect(r.range).toEqual({ min: 10, max: 30 });
  });
});

describe("유형 테이블 · helper", () => {
  it("경조사 유형 5종, id 모두 고유", () => {
    expect(EVENT_TYPES).toHaveLength(5);
    const ids = new Set(EVENT_TYPES.map((e) => e.id));
    expect(ids.size).toBe(5);
  });

  it("getEventType 은 라벨을 준다", () => {
    expect(getEventType("wedding").label).toBe("결혼");
    expect(getEventType("funeral").label).toBe("장례");
  });
});
