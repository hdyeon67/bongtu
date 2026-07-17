import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "@/lib/content/guides";
import { PageAds } from "@/components/AdRails";

export const metadata: Metadata = {
  title: "경조사 가이드",
  description:
    "결혼식 축의금, 장례식 조의금, 돌잔치 축하금, 개업 축하, 봉투 쓰는 법, 계좌이체 매너까지 — 경조사비 참고 가이드.",
};

export default function GuideIndex() {
  return (
    <main className="mx-auto w-full max-w-md px-5 py-8">
      <header className="mb-6">
        <Link href="/" className="text-sm text-ink-faint">
          ← 홈으로
        </Link>
        <h1 className="mt-3 text-3xl font-extrabold text-ink">경조사 가이드</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
          경조사비, 얼마가 적당할지 헷갈릴 때 참고하세요.
        </p>
      </header>

      <div className="space-y-2.5">
        {GUIDES.map((g) => (
          <Link
            key={g.slug}
            href={`/guide/${g.slug}`}
            className="paper-card flex items-center gap-3 px-4 py-4 transition hover:border-ink/40"
          >
            <span className="flex-1">
              <span className="block text-[15px] font-semibold text-ink">
                {g.keyword}
              </span>
              <span className="block text-xs text-ink-faint">{g.metaTitle}</span>
            </span>
            <span className="text-ink-faint" aria-hidden>
              ›
            </span>
          </Link>
        ))}
      </div>

      {/* 광고 — 가이드 페이지 허용 */}
      <PageAds className="mt-8" />
    </main>
  );
}
