// 결과 하단 "함께 보면 좋은 가이드" — 가이드의 주 진입점.
//
// 사용자가 가이드를 원하는 순간은 랜딩이 아니라 금액을 본 직후("이게 맞나?
// 봉투는 어떻게 쓰지?")다. 그래서 결과 페이지가 1순위 진입점이 된다.
// 자사 콘텐츠 순환이 먼저이므로 크로스배너(타 앱)보다 위에 배치한다.
// ※ 장례에도 노출한다 — 유머·광고와 달리 예절 정보는 맥락상 오히려 필요하다.
//    (장례식-조의금 자체는 별도 "조문 예절 가이드 보기" 버튼이 담당 → 중복 제외)

import Link from "next/link";
import { GUIDES_BY_EVENT, getGuide, guideHref } from "@/lib/content/guides";
import type { EventType } from "@/lib/bongtu-engine";

export function GuideCards({ eventType }: { eventType: EventType }) {
  const guides = (GUIDES_BY_EVENT[eventType] ?? [])
    .map((slug) => getGuide(slug))
    .filter((g): g is NonNullable<typeof g> => !!g);

  if (guides.length === 0) return null;

  return (
    <section className="mt-8">
      <p className="mb-2 text-xs font-semibold text-ink-faint">
        함께 보면 좋은 가이드
      </p>
      <div className="flex flex-col gap-2">
        {guides.map((g) => (
          <Link
            key={g.slug}
            href={guideHref(g.slug)}
            className="paper-card flex items-center gap-3 px-4 py-3 transition hover:border-ink/40"
          >
            <span className="flex-1">
              <span className="block text-sm font-semibold text-ink">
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
    </section>
  );
}
