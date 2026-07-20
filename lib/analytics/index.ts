// 계측 헬퍼 (analytics-spec.md 준수, app="bongtu")
//   메인: PostHog(쿠키리스 memory persistence) · 보조: Cloudflare Web Analytics
//   원칙: 개인정보 미저장 — 이름·생년월일 없음(이 앱은 애초에 수집 안 함).
//         금액 결과값 전송 금지 — 구간(band)만. 유형·관계밴드 등 비식별 값만.
//
// PostHog 스크립트는 키가 있을 때만 로드되므로(AnalyticsProvider), 키가 없으면
// track() 은 안전한 no-op 이다.

type PostHog = { capture: (event: string, props?: Record<string, unknown>) => void };

declare global {
  interface Window {
    posthog?: PostHog;
  }
}

/** bongtu 이벤트 (analytics-spec.md §2, 프리미엄 요소 미사용). */
export type AnalyticsEvent =
  | "landing_view"
  // 공통 스키마(analytics-spec.md). 결과 페이지 이동 직전에 발사 — 앱 간 퍼널 비교 기준.
  | "input_submit"
  | "calc_complete"
  | "result_view"
  | "share_click"
  | "guide_view"
  | "cross_banner_click";

/** 이벤트 전송 (키 없으면 no-op). PII·금액값 금지 — 비식별 속성만 전달할 것. */
export function track(event: AnalyticsEvent, props: Record<string, unknown> = {}): void {
  if (typeof window === "undefined") return;
  try {
    window.posthog?.capture(event, { app: "bongtu", ...props });
  } catch {
    /* 계측 실패는 조용히 무시 */
  }
}

/** document.referrer → 유입 유형 분류. */
export function referrerType(): "sns" | "search" | "cross" | "direct" {
  if (typeof document === "undefined") return "direct";
  const ref = document.referrer;
  if (!ref) return "direct";
  let host = "";
  try {
    host = new URL(ref).hostname;
  } catch {
    return "direct";
  }
  if (/(t\.co|twitter|x\.com|instagram|threads|facebook|kakao|band|tiktok|youtube)/i.test(host))
    return "sns";
  if (/(google|naver|daum|bing|yahoo|duckduckgo)/i.test(host)) return "search";
  if (/fineboll\.com$/i.test(host)) return "cross";
  return "direct";
}
