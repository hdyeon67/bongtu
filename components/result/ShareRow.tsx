"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";

// 공유 행 — 결과 링크 복사. 장례 결과에는 렌더하지 않는다(호출부에서 제외).
export function ShareRow() {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      const url = typeof window !== "undefined" ? window.location.href : "";
      await navigator.clipboard.writeText(url);
      track("share_click", { channel: "link" });
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // 클립보드 미지원 환경은 조용히 무시
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={copyLink}
        className="w-full rounded-2xl border-[1.5px] border-ink/80 bg-transparent py-3 text-sm font-semibold text-ink transition active:translate-y-px"
      >
        {copied ? "링크가 복사됐어요" : "결과 링크 복사하기"}
      </button>
    </div>
  );
}
