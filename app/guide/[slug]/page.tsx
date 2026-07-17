import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGuide, GUIDE_SLUGS, relatedGuides } from "@/lib/content/guides";
import { TrackView } from "@/components/analytics/TrackView";
import { PageAds } from "@/components/AdRails";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return GUIDE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(decodeURIComponent(slug));
  if (!guide) return { title: "가이드" };
  return {
    title: guide.metaTitle,
    description: guide.description,
    openGraph: { title: guide.metaTitle, description: guide.description },
  };
}

export default async function GuidePage({ params }: { params: Params }) {
  const { slug } = await params;
  const guide = getGuide(decodeURIComponent(slug));
  if (!guide) notFound();

  const calm = guide.tone === "calm";
  const related = relatedGuides(guide.slug);

  return (
    <main className="mx-auto w-full max-w-md px-5 py-8">
      <TrackView event="guide_view" props={{ slug: guide.slug }} />
      <nav className="mb-5 text-sm text-ink-faint">
        <Link href="/guide" className="hover:text-ink">
          경조사 가이드
        </Link>
        <span className="mx-1.5">›</span>
        <span>{guide.keyword}</span>
      </nav>

      <header className="mb-5">
        <h1 className="text-[26px] font-extrabold leading-snug text-ink">
          {guide.title}
        </h1>
      </header>

      <p className="mb-7 text-[15px] leading-relaxed text-ink-soft">{guide.lead}</p>

      {!calm && (
        <Link
          href="/"
          className="mb-8 block w-full rounded-2xl bg-ink py-4 text-center text-base font-bold text-paper"
        >
          내 축의금 계산하기 →
        </Link>
      )}

      <article className="space-y-6">
        {guide.sections.map((s) => (
          <section key={s.h}>
            <h2 className="mb-2 text-lg font-bold text-ink">{s.h}</h2>
            <p className="text-[15px] leading-relaxed text-ink-soft">{s.p}</p>
          </section>
        ))}
      </article>

      <section className="mt-9">
        <h2 className="mb-3 text-lg font-bold text-ink">자주 묻는 질문</h2>
        <div className="space-y-3">
          {guide.faq.map((f) => (
            <div key={f.q} className="paper-card p-4">
              <p className="mb-1.5 text-[15px] font-semibold text-ink">Q. {f.q}</p>
              <p className="text-sm leading-relaxed text-ink-soft">A. {f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 관련 가이드 — 가이드 간 회유·내부 링크 */}
      {related.length > 0 && (
        <section className="mt-9">
          <h2 className="mb-3 text-lg font-bold text-ink">관련 가이드</h2>
          <div className="flex flex-col gap-2">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/guide/${r.slug}`}
                className="paper-card flex items-center gap-3 px-4 py-3 transition hover:border-ink/40"
              >
                <span className="flex-1">
                  <span className="block text-sm font-semibold text-ink">
                    {r.keyword}
                  </span>
                  <span className="block text-xs text-ink-faint">{r.metaTitle}</span>
                </span>
                <span className="text-ink-faint" aria-hidden>
                  ›
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <Link
        href="/"
        className="mt-9 block w-full rounded-2xl bg-ink py-4 text-center text-base font-bold text-paper"
      >
        {calm ? "축의금 계산기로 이동" : "지금 내 축의금 계산하기 →"}
      </Link>

      <p className="mt-6 text-center text-xs leading-relaxed text-ink-faint">
        본 내용은 통계·관습 기반 참고용이며 정답이 아니에요.
      </p>

      {/* 광고 — 가이드 페이지 허용 */}
      <PageAds className="mt-8" />
    </main>
  );
}
