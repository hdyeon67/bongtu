import { describe, expect, it } from "vitest";
import { buildBongtu } from "../result";
import { snapToLadder, stepDown } from "../ladder";
import { applyPremiumVenue } from "../rules";
import type { BongtuInput } from "../types";

// 대표 입력들 — 유형·관계·토글 조합을 고루 커버
const SAMPLES: BongtuInput[] = [
  { eventType: "wedding", relation: "close_friend" },
  { eventType: "wedding", relation: "family", premiumVenue: true, plusOne: true },
  { eventType: "wedding", relation: "best_friend", attend: false },
  { eventType: "funeral", relation: "close" },
  { eventType: "funeral", relation: "direct" },
  { eventType: "dol", relation: "friend", plusOne: true },
  { eventType: "hwangap", relation: "relative", reciprocal: true, receivedManwon: 10 },
  { eventType: "opening", relation: "friend_colleague" },
];

describe("결정성 — 같은 입력은 항상 같은 출력", () => {
  it("buildBongtu 는 각 대표 입력에 대해 1000회 반복 완전 동일", () => {
    for (const input of SAMPLES) {
      const first = JSON.stringify(buildBongtu(input));
      for (let i = 0; i < 1000; i++) {
        expect(JSON.stringify(buildBongtu(input))).toBe(first);
      }
    }
  });

  it("하위 순수 함수도 반복 호출에 안정적", () => {
    for (let i = 0; i < 50; i++) {
      expect(snapToLadder(13)).toBe(15);
      expect(stepDown(15)).toBe(10);
      expect(applyPremiumVenue({ rec: 10, min: 7, max: 15 })).toEqual({
        rec: 14,
        min: 10,
        max: 20,
      });
    }
  });

  it("서로 다른 입력은 서로 다른 결과를 낸다", () => {
    const a = JSON.stringify(buildBongtu({ eventType: "wedding", relation: "acquaintance" }));
    const b = JSON.stringify(buildBongtu({ eventType: "wedding", relation: "family" }));
    expect(a).not.toBe(b);
  });
});
