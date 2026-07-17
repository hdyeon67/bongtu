import { describe, expect, it } from "vitest";
import { LADDER, snapToLadder, stepDown, clampRange } from "../ladder";
import { buildBongtu } from "../result";
import { getRelations, EVENT_TYPES } from "../events";
import { isGuidanceOnly } from "../matrix";

describe("스냅 사다리 — 4·9 회피 보장", () => {
  it("LADDER 전 rung 의 만원 표기에 숫자 4·9 미포함", () => {
    for (const rung of LADDER) {
      expect(String(rung)).not.toMatch(/[49]/);
    }
  });

  it("사다리는 오름차순이며 3 으로 시작해 50 으로 끝난다", () => {
    for (let i = 1; i < LADDER.length; i++) {
      expect(LADDER[i]).toBeGreaterThan(LADDER[i - 1]);
    }
    expect(LADDER[0]).toBe(3);
    expect(LADDER[LADDER.length - 1]).toBe(50);
  });
});

describe("snapToLadder — 최근접 · 동점은 위 rung · 클램프", () => {
  it("정확히 rung 이면 그대로", () => {
    for (const rung of LADDER) expect(snapToLadder(rung)).toBe(rung);
  });

  it("최근접 rung 으로 스냅", () => {
    expect(snapToLadder(11)).toBe(10); // 10(1) < 15(4)
    expect(snapToLadder(13)).toBe(15); // 15(2) < 10(3)
    expect(snapToLadder(18)).toBe(20); // 20(2) < 15(3)
    expect(snapToLadder(23)).toBe(20); // 20(3) < 30(7)
  });

  it("동점이면 위 rung(과소 회피)", () => {
    expect(snapToLadder(4)).toBe(5); // 3·5 동점 → 5
    expect(snapToLadder(6)).toBe(7); // 5·7 동점 → 7
    expect(snapToLadder(8.5)).toBe(10); // 7·10 동점 → 10
    expect(snapToLadder(12.5)).toBe(15); // 10·15 동점 → 15
    expect(snapToLadder(25)).toBe(30); // 20·30 동점 → 30
  });

  it("하한 미만 → 3, 상한 초과 → 50", () => {
    expect(snapToLadder(0)).toBe(3);
    expect(snapToLadder(-10)).toBe(3);
    expect(snapToLadder(2)).toBe(3);
    expect(snapToLadder(100)).toBe(50);
  });
});

describe("stepDown — 한 단계 하향", () => {
  it("바로 아래 rung 을 반환", () => {
    expect(stepDown(10)).toBe(7);
    expect(stepDown(15)).toBe(10);
    expect(stepDown(20)).toBe(15);
    expect(stepDown(50)).toBe(30);
    expect(stepDown(7)).toBe(5);
    expect(stepDown(5)).toBe(3);
  });

  it("rung 사이 값이면 바로 아래 rung", () => {
    expect(stepDown(4)).toBe(3);
    expect(stepDown(12)).toBe(10);
  });

  it("최소 rung 이하이면 3 으로 클램프", () => {
    expect(stepDown(3)).toBe(3);
    expect(stepDown(1)).toBe(3);
  });
});

describe("clampRange — min ≤ rec ≤ max 강제", () => {
  it("정상 순서는 그대로", () => {
    expect(clampRange(5, 10, 15)).toEqual({ min: 5, rec: 10, max: 15 });
  });
  it("rec 이 범위를 벗어나면 클램프", () => {
    expect(clampRange(5, 20, 15)).toEqual({ min: 5, rec: 15, max: 15 });
    expect(clampRange(5, 1, 15)).toEqual({ min: 5, rec: 5, max: 15 });
  });
  it("min/max 뒤집힘도 정렬", () => {
    expect(clampRange(15, 10, 5)).toEqual({ min: 5, rec: 10, max: 15 });
  });
});

describe("스윕 — 모든 유효 조합의 결과값이 사다리 위·4·9 미출현", () => {
  it("recommended·range 는 항상 LADDER 원소이고 4·9 를 포함하지 않는다", () => {
    const toggleCombos = [
      {},
      { attend: false },
      { premiumVenue: true },
      { plusOne: true },
      { premiumVenue: true, plusOne: true },
      { reciprocal: true },
      { reciprocal: true, receivedManwon: 3 },
      { reciprocal: true, receivedManwon: 8 },
      { reciprocal: true, receivedManwon: 100 },
    ] as const;
    const ladderSet = new Set<number>(LADDER);

    for (const meta of EVENT_TYPES) {
      for (const relation of getRelations(meta.id)) {
        if (isGuidanceOnly(meta.id, relation)) continue; // 별도 안내는 숫자 없음
        for (const toggles of toggleCombos) {
          const r = buildBongtu({ eventType: meta.id, relation, ...toggles });
          expect(r.recommended).not.toBeNull();
          expect(r.range).not.toBeNull();
          const rec = r.recommended as number;
          const { min, max } = r.range as { min: number; max: number };
          for (const v of [rec, min, max]) {
            expect(ladderSet.has(v)).toBe(true);
            expect(String(v)).not.toMatch(/[49]/);
          }
          expect(min).toBeLessThanOrEqual(rec);
          expect(rec).toBeLessThanOrEqual(max);
        }
      }
    }
  });
});
