// 랜딩 하단 가이드 칩 — 계산하지 않고 이탈할 사용자 회수 + 가이드 내부 링크(SEO).
//
// ⚠️ 반드시 플로우 "아래"에만 둔다. 입력 3초 컷 원칙상 위쪽에 끼우면 방해가 된다.
// 서버 컴포넌트 — 가이드 본문이 클라이언트 번들에 들어가지 않게 한다.

import Link from "next/link";
import { GUIDES } from "@/lib/content/guides";

export function GuideChips() {
  return (
    <section className="mt-10 border-t border-border/60 pt-6">
      <p className="mb-1.5 text-xs font-semibold text-ink-faint">경조사 가이드</p>
      <p className="mb-3 text-[13px] leading-relaxed text-ink-soft">
        봉투 쓰는 법, 계좌이체 매너처럼 금액 말고도 헷갈리는 것들을 정리했어요.
      </p>
      <div className="flex flex-wrap gap-1.5">
        {GUIDES.map((g) => (
          <Link
            key={g.slug}
            href={`/guide/${g.slug}`}
            className="rounded-full border border-border bg-white/60 px-3 py-1.5 text-xs font-medium text-ink-soft transition hover:border-ink/40 hover:text-ink"
          >
            {g.keyword}
          </Link>
        ))}
      </div>
    </section>
  );
}
