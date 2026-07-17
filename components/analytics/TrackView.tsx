"use client";

import { useEffect } from "react";
import { track, type AnalyticsEvent } from "@/lib/analytics";

// 마운트 시 1회 뷰 이벤트를 쏘는 경량 트래커(서버 컴포넌트에서 삽입용).
// PII·금액값 금지 — 호출부에서 비식별 props 만 넘길 것.
export function TrackView({
  event,
  props,
}: {
  event: AnalyticsEvent;
  props?: Record<string, unknown>;
}) {
  useEffect(() => {
    track(event, props);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
