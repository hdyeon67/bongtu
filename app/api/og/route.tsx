// 동적 OG 이미지 — 링크/카톡 미리보기 + PNG 저장 카드.
//   next/og(satori) 기반, 외부 키·CDN 불필요. bujeok 하드닝 패턴 적용:
//   - 한글 폰트는 워커 ASSETS 의 KS X 1001 서브셋(337KB) — 모듈 스코프 1회 로드
//   - 솔리드 배경/카드(그라데이션·섀도 없음), Cache API 로 d별 1회 렌더 후 엣지 캐시
//   - 장례(funeral)는 유머 없이 차분한 톤. 잘못된 d 는 브랜드 카드로 폴백.
//   - v=card 면 1:1 저장 레이아웃(워터마크), 아니면 링크 프리뷰(1200×630).
//   ※ 서브셋 폰트엔 이모지 글리프가 없어 이모지는 넣지 않는다(두부 방지).

import type { CSSProperties } from "react";
import { ImageResponse } from "next/og";
import { decodeSelections } from "@/lib/share/encode";
import { buildBongtu, getEventType } from "@/lib/bongtu-engine";
import { selectHumor } from "@/lib/copy";
import { relationLabel, EVENT_COLOR } from "@/lib/labels";

export const runtime = "nodejs";

const FONT_PATH = "/fonts/pretendard-kr-subset.ttf";
const PAPER = "#faf6ee";
const INK = "#2a2622";

let cachedFont: ArrayBuffer | null = null;
async function loadFont(origin: string): Promise<ArrayBuffer | null> {
  if (cachedFont) return cachedFont;
  try {
    const res = await fetch(new URL(FONT_PATH, origin), { cache: "force-cache" });
    if (!res.ok) return null;
    cachedFont = await res.arrayBuffer();
    return cachedFont;
  } catch {
    return null;
  }
}

const OG_HEADERS = {
  "Cache-Control":
    "public, immutable, no-transform, max-age=31536000, s-maxage=31536000",
};

export async function GET(req: Request): Promise<Response> {
  const cache = (globalThis as { caches?: { default?: Cache } }).caches?.default;
  const cacheKey = new Request(new URL(req.url).toString(), { method: "GET" });

  if (cache) {
    const hit = await cache.match(cacheKey);
    if (hit) return hit;
  }

  const res = await render(req);

  if (cache && res.ok) {
    try {
      await cache.put(cacheKey, res.clone());
    } catch {
      /* 캐시 저장 실패는 무시 */
    }
  }
  return res;
}

async function render(req: Request): Promise<Response> {
  const { searchParams } = new URL(req.url);
  const d = searchParams.get("d");
  const isCard = searchParams.get("v") === "card";
  const font = await loadFont(req.url);
  const fonts = font
    ? [{ name: "Pretendard", data: font, weight: 700 as const, style: "normal" as const }]
    : undefined;

  const W = isCard ? 1080 : 1200;
  const H = isCard ? 1080 : 630;

  const input = decodeSelections(d);

  // 잘못된 링크 → 브랜드 카드
  if (!input) {
    return new ImageResponse(<BrandCard />, { width: W, height: H, fonts, headers: OG_HEADERS });
  }

  const result = buildBongtu(input);
  const meta = getEventType(result.eventType);
  const relLabel = relationLabel(result.eventType, result.relation);
  const color = EVENT_COLOR[result.eventType];
  const humor = selectHumor(result);
  const amountText =
    result.recommended !== null ? `추천 ${result.recommended}만원` : "별도 안내";

  // 장례 → 차분한 톤(유머·강조색 없음)
  if (result.isFuneral) {
    return new ImageResponse(
      (
        <div style={base(PAPER)}>
          {/* 관계 분류는 링크 미리보기에 노출하지 않는다(받는 사람이 봄). 저장 카드에만 표시. */}
          {isCard ? (
            <div style={{ display: "flex", fontSize: 30, fontWeight: 700, color: "#6b6b6b" }}>
              {meta.label} · {relLabel}
            </div>
          ) : null}
          <div
            style={{
              display: "flex",
              marginTop: 22,
              fontSize: isCard ? 52 : 44,
              fontWeight: 700,
              color: INK,
            }}
          >
            삼가 고인의 명복을 빕니다
          </div>
          <div style={{ display: "flex", marginTop: 26, fontSize: 24, color: "#8a8177" }}>
            축의금 계산기
          </div>
        </div>
      ),
      { width: W, height: H, fonts, headers: OG_HEADERS },
    );
  }

  // 결혼·돌·개업 등 → 유머 카드
  return new ImageResponse(
    (
      <div style={base(color)}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: isCard ? 900 : 980,
            padding: isCard ? "70px 60px" : "52px 56px",
            borderRadius: 40,
            background: "#ffffff",
            border: `5px solid ${INK}`,
          }}
        >
          {/* 관계 분류("그냥 아는 사이" 등)는 링크 미리보기에 노출하지 않는다 — 받는 사람이 봄. */}
          {isCard ? (
            <div style={{ display: "flex", fontSize: 28, fontWeight: 700, color: INK }}>
              {meta.label} · {relLabel}
            </div>
          ) : null}
          <div
            style={{
              display: "flex",
              textAlign: "center",
              marginTop: 24,
              fontSize: isCard ? 60 : 52,
              fontWeight: 700,
              lineHeight: 1.25,
              color: INK,
            }}
          >
            {/* 유머 문구가 없으면 저장 카드는 금액을, 링크 미리보기는 금액 대신 중립 문구를 쓴다. */}
            {humor ?? (isCard ? amountText : "얼마 낼지 고민될 때")}
          </div>
          {/* 금액도 링크 미리보기엔 숨긴다(내가 얼마 낼지 공개되면 곤란). 저장 카드에만 표시. */}
          {isCard ? (
            <div
              style={{
                display: "flex",
                marginTop: 30,
                padding: "10px 24px",
                borderRadius: 999,
                background: PAPER,
                fontSize: 30,
                fontWeight: 700,
                color: INK,
              }}
            >
              {amountText}
            </div>
          ) : null}
        </div>
        <div style={{ display: "flex", marginTop: 26, fontSize: 24, fontWeight: 700, color: INK }}>
          축의금 계산기
        </div>
      </div>
    ),
    { width: W, height: H, fonts, headers: OG_HEADERS },
  );
}

function base(bg: string): CSSProperties {
  return {
    width: "100%",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "Pretendard",
    background: bg,
    padding: 40,
  };
}

// 홈/기본 공유 OG — 경조사 봉투 모티프.
//   조사 근거: 한국 경조사 봉투는 '민무늬 흰(크림) 봉투 + 앞면 중앙 세로 문구'가 관례이자 격식.
//   빨간 봉투는 쓰지 않는다(중국 훙바오와 다름). 문구는 결혼 한정(축 결혼) 대신 경조사 전체에
//   걸치는 중립 한글로. URL 은 넣지 않는다.
function BrandCard() {
  const vertical = ["마", "음", "을", "담", "아"];
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        background: "#f3ece0",
        padding: "48px 84px",
        fontFamily: "Pretendard",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ display: "flex", fontSize: 104, fontWeight: 700, color: INK }}>
          축의금 계산기
        </div>
        <div style={{ display: "flex", marginTop: 22, fontSize: 38, color: "#575049" }}>
          경조사비 얼마 낼까
        </div>
      </div>

      {/* 경조사 봉투 (세로형, 크림 + 잉크 외곽) */}
      <div
        style={{
          display: "flex",
          width: 320,
          height: 440,
          alignItems: "center",
          justifyContent: "center",
          border: `3px solid ${INK}`,
          borderRadius: 8,
          background: PAPER,
        }}
      >
        {/* 앞면 중앙 세로 문구 띠 */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            border: "2px solid #cdc2ab",
            borderRadius: 4,
            padding: "24px 14px",
          }}
        >
          {vertical.map((ch, i) => (
            <div
              key={i}
              style={{ display: "flex", fontSize: 44, fontWeight: 700, color: INK }}
            >
              {ch}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
