// 색 드리프트 가드 — 토큰(lib/config/brand.ts)을 import 할 수 없는 정적 파일들과
// 값이 두 곳에 적히기 쉬운 지점을 검사한다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { STAMP, EVENT, IDENTITY, PAPER, INK } from "../brand";
import { EVENT_COLOR } from "../../labels";

const root = resolve(__dirname, "../../..");
const read = (p: string) => readFileSync(resolve(root, p), "utf8");
const hexes = (s: string) => (s.match(/#[0-9a-fA-F]{6}\b/g) ?? []).map((h) => h.toLowerCase());
const ALL = [STAMP, IDENTITY, ...Object.values(EVENT)].map((v) => v.toLowerCase());

function hslToHex(h: number, s: number, l: number): string {
  const c = (1 - Math.abs((2 * l) / 100 - 1)) * (s / 100);
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l / 100 - c / 2;
  const seg = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][
    Math.floor((h % 360) / 60)
  ];
  return "#" + seg.map((v) => Math.round((v + m) * 255).toString(16).padStart(2, "0")).join("");
}

describe("경조사 유형색 단일 출처", () => {
  it("lib/labels.ts 의 EVENT_COLOR 가 brand.ts 를 그대로 쓴다", () => {
    expect(EVENT_COLOR).toEqual(EVENT);
  });

  it("5개 유형 색이 서로 다르다", () => {
    expect(new Set(Object.values(EVENT)).size).toBe(5);
  });

  it("아이덴티티와 환갑색은 값이 같아도 별도 상수다(의미가 다름)", () => {
    // 값이 갈라지는 것 자체는 허용 — 여기서 검사하는 건 "둘 다 존재한다"는 사실이다.
    expect(IDENTITY).toBeTruthy();
    expect(EVENT.hwangap).toBeTruthy();
  });
});

describe("정적 파일 미러 (import 불가 → 값 일치 검사)", () => {
  it("app/icon.svg 배경 fill = IDENTITY", () => {
    const bg = read("app/icon.svg").match(/<rect[^>]*fill="(#[0-9a-fA-F]{6})"/);
    expect(bg?.[1]?.toLowerCase()).toBe(IDENTITY.toLowerCase());
  });

  it("app/globals.css 변수 = 토큰과 일치", () => {
    const css = read("app/globals.css");
    const v = (name: string) =>
      css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1]?.toLowerCase();
    expect(v("stamp")).toBe(STAMP.toLowerCase());
    expect(v("identity")).toBe(IDENTITY.toLowerCase());
    expect(v("paper")).toBe(PAPER.toLowerCase());
    expect(v("ink")).toBe(INK.toLowerCase());
  });

  it("globals 의 --primary(HSL) 가 STAMP 와 같은 색이다", () => {
    const m = read("app/globals.css").match(/--primary:\s*([\d.]+)\s+([\d.]+)%\s+([\d.]+)%/);
    expect(m).toBeTruthy();
    const [h, s, l] = m!.slice(1).map(Number);
    expect(hslToHex(h, s, l)).toBe(STAMP.toLowerCase());
  });
});

describe("하드코딩된 브랜드색 없음", () => {
  for (const f of ["app/manifest.ts", "tailwind.config.ts", "lib/labels.ts"]) {
    it(`${f} — 토큰 값 직접 표기 0건`, () => {
      expect(hexes(read(f)).filter((h) => ALL.includes(h))).toEqual([]);
    });
  }
});
