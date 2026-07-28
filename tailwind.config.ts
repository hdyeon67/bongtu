import type { Config } from "tailwindcss";
import { EVENT, STAMP, PAPER, INK } from "./lib/config/brand";

// ⚠️ 색 값은 lib/config/brand.ts 가 단일 출처다 — 여기에 새 값을 직접 적지 말 것.

// 축의금 계산기 디자인 토큰 — 단정한 봉투/문구점 무드.
// 크림 종이 배경 + 잉크 텍스트 + 경조사 유형별 포인트 색. 정보 영역은 신뢰감 있는
// 정돈된 톤. (색 초안 — 결과/랜딩 UI Phase 에서 확장한다.)
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 크림 종이 질감
        paper: {
          DEFAULT: PAPER,
          soft: "#f3ece0",
          deep: "#e8ddc9",
        },
        // 잉크 텍스트
        ink: {
          DEFAULT: INK,
          soft: "#575049",
          faint: "#8a8177",
        },
        // 경조사 유형별 포인트 색 (결혼 연분홍·돌 노랑·개업 초록·환갑 금색·장례 무채색)
        event: EVENT,
        // 인주 붉은색 포인트(= --primary). 종이·잉크 위 유일한 채색.
        stamp: STAMP,
        // shadcn 계열 토큰
        border: "hsl(var(--border))",
        foreground: "hsl(var(--foreground))",
        "muted-foreground": "hsl(var(--muted-foreground))",
        primary: "hsl(var(--primary))",
      },
      fontFamily: {
        sans: ["Pretendard", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        pop: "5px 5px 0 0 rgba(42,38,34,0.12)",
        popsm: "3px 3px 0 0 rgba(42,38,34,0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
