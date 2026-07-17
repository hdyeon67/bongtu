"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";

// 유머 카드 PNG 저장 — 서버 OG 라우트(1:1 카드 변형)를 받아 다운로드.
// 별도 라이브러리 없이 결정적 서버 렌더를 재사용한다.
export function SaveCardButton() {
  const [busy, setBusy] = useState(false);

  async function save() {
    if (busy) return;
    setBusy(true);
    try {
      track("share_click", { channel: "png" });
      const d = new URLSearchParams(window.location.search).get("d") ?? "";
      const res = await fetch(`/api/og?d=${encodeURIComponent(d)}&v=card`);
      const blob = await res.blob();
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = "축의금-카드.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(href);
    } catch {
      /* 저장 실패는 조용히 무시 */
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={save}
      disabled={busy}
      className="w-full rounded-2xl border-[1.5px] border-ink/80 py-3 text-sm font-semibold text-ink transition active:translate-y-px disabled:opacity-50"
    >
      {busy ? "이미지 만드는 중…" : "유머 카드 이미지 저장"}
    </button>
  );
}
