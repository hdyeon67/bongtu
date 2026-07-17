import { describe, expect, it } from "vitest";
import {
  encodeSelections,
  decodeSelections,
  resultHref,
} from "../encode";
import type { BongtuInput } from "@/lib/bongtu-engine";

const SAMPLES: BongtuInput[] = [
  { eventType: "wedding", relation: "close_friend" },
  {
    eventType: "wedding",
    relation: "family",
    premiumVenue: true,
    plusOne: true,
  },
  { eventType: "wedding", relation: "best_friend", attend: false },
  { eventType: "funeral", relation: "direct" },
  { eventType: "dol", relation: "friend", reciprocal: true, receivedManwon: 10 },
  { eventType: "opening", relation: "acquaintance" },
];

describe("선택값 인코딩 — 왕복", () => {
  it("encode → decode 가 원래 선택값과 일치", () => {
    for (const input of SAMPLES) {
      const decoded = decodeSelections(encodeSelections(input));
      expect(decoded).toEqual(input);
    }
  });

  it("URL 세이프 문자만 사용", () => {
    for (const input of SAMPLES) {
      expect(encodeSelections(input)).toMatch(/^[A-Za-z0-9\-_]+$/);
    }
  });

  it("resultHref 는 /result?d= 로 시작", () => {
    const href = resultHref({ eventType: "wedding", relation: "close_friend" });
    expect(href.startsWith("/result?d=")).toBe(true);
  });
});

describe("디코딩 방어 — 개인정보/유효성", () => {
  it("빈 값·깨진 값은 null", () => {
    expect(decodeSelections(null)).toBeNull();
    expect(decodeSelections(undefined)).toBeNull();
    expect(decodeSelections("")).toBeNull();
    expect(decodeSelections("!!!not-base64!!!")).toBeNull();
  });

  it("유효하지 않은 유형·관계 조합은 null", () => {
    const bad = Buffer.from(
      JSON.stringify({ e: "wedding", r: "direct" }),
    ).toString("base64url");
    expect(decodeSelections(bad)).toBeNull();
    const badType = Buffer.from(JSON.stringify({ e: "xxx", r: "close" })).toString(
      "base64url",
    );
    expect(decodeSelections(badType)).toBeNull();
  });

  it("기본값(참석)은 URL 에 싣지 않아 짧게 유지", () => {
    const short = encodeSelections({ eventType: "wedding", relation: "acquaintance" });
    const long = encodeSelections({
      eventType: "wedding",
      relation: "acquaintance",
      attend: false,
      premiumVenue: true,
      plusOne: true,
      reciprocal: true,
      receivedManwon: 10,
    });
    expect(short.length).toBeLessThan(long.length);
  });
});
