// 랜딩 — 서버 컴포넌트. 선택 플로우만 클라이언트로 분리해 번들을 줄인다.
// 가이드 진입: 헤더의 작은 링크(상단) + 플로우 아래 칩(하단). 플로우는 방해하지 않는다.

import Link from "next/link";
import { LandingFlow } from "@/components/landing/LandingFlow";
import { GuideChips } from "@/components/landing/GuideChips";

export default function LandingPage() {
  return (
    <main className="mx-auto w-full max-w-lg px-5 pb-16 pt-10">
      <header className="mb-8">
        <div className="mb-3 flex justify-end">
          <Link
            href="/guide"
            className="text-xs font-medium text-ink-faint underline underline-offset-2 transition hover:text-ink"
          >
            경조사 가이드
          </Link>
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight">축의금 계산기</h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            경조사·관계·상황만 고르면 3초 만에 추천 금액을 알려드려요.
          </p>
        </div>
      </header>

      <LandingFlow />

      <p className="mt-6 text-center text-[11px] leading-relaxed text-ink-faint">
        본 금액은 통계·관습 기반 참고용이며 정답이 아니에요.
        <br />
        입력값은 서버에 저장되지 않아요.
      </p>

      <GuideChips />
    </main>
  );
}
