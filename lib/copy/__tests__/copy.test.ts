import { describe, expect, it } from "vitest";
import {
  HUMOR_LINES,
  AMOUNT_BAND_COUNT,
  HUMOR_VARIANT_COUNT,
  amountBand,
} from "../humor";
import { MANNER_TIPS } from "../tips";
import { REASON_TEXT } from "../reasons";
import {
  selectReasons,
  selectHumor,
  selectMannerTip,
  renderResultCopy,
} from "../select";
import { buildBongtu, EVENT_TYPES, getRelations } from "@/lib/bongtu-engine";
import type { ReasonCode } from "@/lib/bongtu-engine";

const HUMOR_TYPES = ["wedding", "dol", "opening"] as const;

const ALL_REASON_CODES: ReasonCode[] = [
  "BASE_BAND",
  "PREMIUM_VENUE",
  "ABSENT_STEP_DOWN",
  "PLUS_ONE",
  "RECIPROCAL_FIRST",
  "RECIPROCAL_MATCH",
  "ODD_SNAP",
  "DIRECT_FAMILY_GUIDANCE",
  "OPENING_GIFT_ALT",
];

describe("문구 풀 규모 & 구조", () => {
  it("유머 = 3유형 × 금액구간 5 × 변형 6 = 90개", () => {
    let count = 0;
    for (const type of HUMOR_TYPES) {
      expect(HUMOR_LINES[type]).toHaveLength(AMOUNT_BAND_COUNT);
      for (const band of HUMOR_LINES[type]) {
        expect(band).toHaveLength(HUMOR_VARIANT_COUNT);
        count += band.length;
      }
    }
    expect(count).toBe(90);
  });

  it("매너 팁 = 5유형 × 8 = 40개", () => {
    let count = 0;
    for (const meta of EVENT_TYPES) {
      expect(MANNER_TIPS[meta.id]).toHaveLength(8);
      count += MANNER_TIPS[meta.id].length;
    }
    expect(count).toBe(40);
  });

  it("근거 문구는 모든 ReasonCode 를 덮는다", () => {
    for (const code of ALL_REASON_CODES) {
      expect(REASON_TEXT[code]).toBeTruthy();
    }
    expect(Object.keys(REASON_TEXT)).toHaveLength(ALL_REASON_CODES.length);
  });

  it("전체 사전 생성 문구는 130개 이상", () => {
    const humor = HUMOR_TYPES.reduce(
      (s, t) => s + HUMOR_LINES[t].reduce((a, b) => a + b.length, 0),
      0,
    );
    const tips = EVENT_TYPES.reduce((s, m) => s + MANNER_TIPS[m.id].length, 0);
    expect(humor + tips + ALL_REASON_CODES.length).toBeGreaterThanOrEqual(130);
  });
});

describe("amountBand — 추천액 → 금액 구간 0~4", () => {
  it("사다리 값을 5구간으로 매핑", () => {
    expect(amountBand(3)).toBe(0);
    expect(amountBand(5)).toBe(0);
    expect(amountBand(7)).toBe(1);
    expect(amountBand(10)).toBe(2);
    expect(amountBand(15)).toBe(3);
    expect(amountBand(20)).toBe(4);
    expect(amountBand(50)).toBe(4);
  });
});

describe("문구 품질 — 비어있지 않음 & 종결부호", () => {
  function humorAndTips(): string[] {
    const out: string[] = [];
    for (const t of HUMOR_TYPES) for (const b of HUMOR_LINES[t]) out.push(...b);
    for (const m of EVENT_TYPES) out.push(...MANNER_TIPS[m.id]);
    return out;
  }

  it("모든 문구가 충분한 길이", () => {
    for (const s of humorAndTips()) expect(s.trim().length).toBeGreaterThan(6);
    for (const code of ALL_REASON_CODES)
      expect(REASON_TEXT[code].trim().length).toBeGreaterThan(6);
  });

  it("모든 문구가 문장부호(. ! ?)로 끝난다", () => {
    for (const s of humorAndTips()) expect(/[.!?]$/.test(s.trim())).toBe(true);
    for (const code of ALL_REASON_CODES)
      expect(/[.!?]$/.test(REASON_TEXT[code].trim())).toBe(true);
  });
});

describe("장례 톤 가이드 — 유머·이모지·느낌표 금지, 건조·정중", () => {
  const emoji = /\p{Extended_Pictographic}/u;

  it("장례 매너 팁에 느낌표·이모지 없음", () => {
    for (const s of MANNER_TIPS.funeral) {
      expect(s).not.toContain("!");
      expect(emoji.test(s)).toBe(false);
    }
  });

  it("장례 맥락 근거(직계 안내)에 느낌표·이모지 없음", () => {
    const s = REASON_TEXT.DIRECT_FAMILY_GUIDANCE;
    expect(s).not.toContain("!");
    expect(emoji.test(s)).toBe(false);
  });

  it("모든 문구에 이모지 없음(전 채널 공용)", () => {
    const all: string[] = [];
    for (const t of HUMOR_TYPES) for (const b of HUMOR_LINES[t]) all.push(...b);
    for (const m of EVENT_TYPES) all.push(...MANNER_TIPS[m.id]);
    for (const code of ALL_REASON_CODES) all.push(REASON_TEXT[code]);
    for (const s of all) expect(emoji.test(s)).toBe(false);
  });
});

describe("금액 단정 표현 지양", () => {
  it("근거 문구에 '정답' 같은 단정 표현 없음", () => {
    const banned = ["정답", "반드시", "무조건"];
    for (const code of ALL_REASON_CODES) {
      for (const w of banned) expect(REASON_TEXT[code]).not.toContain(w);
    }
  });
});

describe("selectHumor — 결혼·돌·개업만", () => {
  it("장례·환갑은 유머 없음(null)", () => {
    expect(selectHumor(buildBongtu({ eventType: "funeral", relation: "close" }))).toBeNull();
    expect(selectHumor(buildBongtu({ eventType: "hwangap", relation: "friend" }))).toBeNull();
    expect(selectHumor(buildBongtu({ eventType: "funeral", relation: "direct" }))).toBeNull();
  });

  it("결혼·돌·개업은 해당 금액구간 풀에서 유머를 낸다", () => {
    for (const type of HUMOR_TYPES) {
      const rel = getRelations(type)[1];
      const r = buildBongtu({ eventType: type, relation: rel });
      const humor = selectHumor(r);
      expect(humor).not.toBeNull();
      const band = amountBand(r.recommended as number);
      expect(HUMOR_LINES[type][band]).toContain(humor);
    }
  });
});

describe("selectReasons — 근거 코드 → 문구", () => {
  it("최대 3줄, 순서 유지, 코드 동반", () => {
    const r = buildBongtu({ eventType: "wedding", relation: "close_friend" });
    const lines = selectReasons(r);
    expect(lines.length).toBeGreaterThanOrEqual(1);
    expect(lines.length).toBeLessThanOrEqual(3);
    expect(lines[0].code).toBe("BASE_BAND");
    expect(lines[0].text).toBe(REASON_TEXT.BASE_BAND);
  });

  it("품앗이면 첫 줄이 RECIPROCAL_FIRST 문구", () => {
    const r = buildBongtu({
      eventType: "wedding",
      relation: "close_friend",
      reciprocal: true,
    });
    const first = selectReasons(r)[0];
    expect(first.code).toBe("RECIPROCAL_FIRST");
    expect(first.text).toBe(REASON_TEXT.RECIPROCAL_FIRST);
  });
});

describe("결정성 — 같은 결과면 같은 문구", () => {
  it("renderResultCopy 는 같은 입력에 항상 동일", () => {
    const samples = [
      { eventType: "wedding", relation: "close_friend" },
      { eventType: "dol", relation: "friend", plusOne: true },
      { eventType: "opening", relation: "acquaintance" },
      { eventType: "funeral", relation: "relative" },
    ] as const;
    for (const s of samples) {
      const a = renderResultCopy(buildBongtu({ ...s }));
      const b = renderResultCopy(buildBongtu({ ...s }));
      expect(a).toEqual(b);
    }
  });

  it("매너 팁은 유형 풀 안에서 선택된다", () => {
    for (const meta of EVENT_TYPES) {
      const rel = getRelations(meta.id)[0];
      const r = buildBongtu({ eventType: meta.id, relation: rel });
      expect(MANNER_TIPS[meta.id]).toContain(selectMannerTip(r));
    }
  });
});
