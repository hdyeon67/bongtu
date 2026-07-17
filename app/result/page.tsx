import type { Metadata } from "next";
import Link from "next/link";
import { decodeSelections } from "@/lib/share/encode";
import { buildBongtu, getEventType } from "@/lib/bongtu-engine";
import { renderResultCopy } from "@/lib/copy";
import { relationLabel, EVENT_COLOR, EVENT_SUBTITLE } from "@/lib/labels";
import { JOMUN_GUIDE_URL } from "@/lib/config/links";
import { ShareRow } from "@/components/result/ShareRow";
import { SaveCardButton } from "@/components/result/SaveCardButton";
import { KakaoShareButton } from "@/components/result/KakaoShareButton";
import { TrackView } from "@/components/analytics/TrackView";
import { CrossPromo } from "@/components/CrossPromo";
import { PageAds } from "@/components/AdRails";
import { RelationScale } from "@/components/result/RelationScale";
import { GuideCards } from "@/components/result/GuideCards";
import {
  GUIDE_BY_REASON,
  PRIMARY_GUIDE_BY_EVENT,
  guideHref,
} from "@/lib/content/guides";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ d?: string }>;
}): Promise<Metadata> {
  const { d } = await searchParams;
  const input = decodeSelections(d);
  if (!input) return { title: "결과" };

  const result = buildBongtu(input);
  // 링크 미리보기는 받는 사람도 본다 → 관계 분류("그냥 아는 사이")와 금액을 노출하지 않는다.
  // 상세는 링크를 열어야 보이고, 미리보기엔 "축의금/조의금" 정도만 남긴다.
  const title = result.isFuneral ? "조의금" : "축의금";
  const description =
    "관계와 상황만 고르면 3초 만에 추천 금액과 범위·근거·매너 팁까지. 통계·관습 기반 참고용.";
  const ogImage = `/api/og?d=${encodeURIComponent(d ?? "")}`;

  return {
    title,
    description,
    // 결과 페이지는 개인 선택 기반이라 색인 제외(robots 와 일관)
    robots: { index: false, follow: true },
    openGraph: { title, description, images: [ogImage] },
    twitter: { card: "summary_large_image", title, description, images: [ogImage] },
  };
}

export default async function ResultPage({
  searchParams,
}: {
  searchParams: Promise<{ d?: string }>;
}) {
  const { d } = await searchParams;
  const input = decodeSelections(d);

  if (!input) {
    return (
      <main className="mx-auto w-full max-w-lg px-5 pb-16 pt-16 text-center">
        <p className="text-lg font-semibold">결과를 불러올 수 없어요.</p>
        <p className="mt-2 text-sm text-ink-soft">
          링크가 오래됐거나 잘못됐을 수 있어요. 다시 계산해 주세요.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-2xl bg-ink px-6 py-3 text-sm font-bold text-paper"
        >
          축의금 계산하기
        </Link>
      </main>
    );
  }

  const result = buildBongtu(input);
  const copy = renderResultCopy(result);
  const meta = getEventType(result.eventType);
  const color = EVENT_COLOR[result.eventType];

  return (
    <main className="mx-auto w-full max-w-lg px-5 pb-16 pt-10">
      {/* 결과 조회 계측 (유형만, 금액값 전송 금지) */}
      <TrackView event="result_view" props={{ event_type: result.eventType }} />

      {/* 헤더 — 유형·관계 */}
      <header className="mb-6 text-center">
        <span
          className="inline-block h-1.5 w-10 rounded-full"
          style={{ backgroundColor: color }}
          aria-hidden
        />
        <h1 className="mt-3 text-lg font-bold">
          {meta.label} · {relationLabel(result.eventType, result.relation)}
        </h1>
        <p className="mt-1 text-xs text-ink-faint">{EVENT_SUBTITLE[result.eventType]}</p>
      </header>

      {/* 금액 블록 */}
      <section className="paper-card animate-amount-pop px-6 py-8 text-center">
        {result.recommended !== null && result.range !== null ? (
          <>
            <p className="text-xs font-medium text-ink-faint">추천 금액</p>
            <p className="mt-1 text-5xl font-extrabold tracking-tight">
              {result.recommended}
              <span className="ml-1 text-2xl font-bold">만원</span>
            </p>
            <p className="mt-3 text-sm text-ink-soft">
              적정 범위 {result.range.min}~{result.range.max}만원
            </p>
          </>
        ) : (
          <>
            <p className="text-xs font-medium text-ink-faint">별도 안내</p>
            <p className="mt-2 text-base font-semibold leading-relaxed">
              {copy.reasons[0]?.text}
            </p>
          </>
        )}
      </section>

      {/* 관계별 기준선 — 내 금액이 어디쯤인지 보여주는 설득 장치 */}
      {result.recommended !== null && (
        <RelationScale eventType={result.eventType} relation={result.relation} />
      )}

      {/* 근거 — 각 규칙을 설명하는 가이드로 바로 연결 */}
      {result.recommended !== null && (
        <section className="mt-5">
          <p className="mb-2 text-xs font-semibold text-ink-faint">이렇게 계산했어요</p>
          <ul className="flex flex-col gap-2">
            {copy.reasons.map((line) => {
              const slug =
                line.code === "BASE_BAND"
                  ? PRIMARY_GUIDE_BY_EVENT[result.eventType]
                  : GUIDE_BY_REASON[line.code];
              return (
                <li
                  key={line.code}
                  className="paper-card px-4 py-3 text-sm leading-relaxed text-ink-soft"
                >
                  {line.text}
                  {slug && (
                    <Link
                      href={guideHref(slug)}
                      className={`ml-1 whitespace-nowrap font-medium underline underline-offset-2 ${
                        result.isFuneral ? "text-ink" : "text-primary"
                      }`}
                    >
                      자세히
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* 유머 카드 — 결혼·돌·개업만 */}
      {copy.humor && (
        <section className="mt-6">
          <div
            className="rounded-2xl border-[1.5px] border-ink/15 px-6 py-7 text-center"
            style={{ backgroundColor: `${color}22` }}
          >
            <p className="text-base font-semibold leading-relaxed">{copy.humor}</p>
            <p className="mt-4 text-[10px] tracking-wide text-ink-faint">
              bongtu.fineboll.com
            </p>
          </div>
        </section>
      )}

      {/* 매너 팁 */}
      <section className="mt-6">
        <p className="mb-2 text-xs font-semibold text-ink-faint">매너 팁</p>
        <div className="paper-card px-4 py-3 text-sm leading-relaxed text-ink-soft">
          {copy.mannerTip}
        </div>
      </section>

      {/* 공유/가이드 분기 — 장례는 공유 대신 조문 가이드 */}
      {result.isFuneral ? (
        <section className="mt-6">
          <Link
            href={JOMUN_GUIDE_URL}
            className="block w-full rounded-2xl border-[1.5px] border-ink/80 py-3 text-center text-sm font-semibold text-ink"
          >
            조문 예절 가이드 보기
          </Link>
        </section>
      ) : (
        <section className="mt-6 flex flex-col gap-2.5">
          {result.allowsShare && <SaveCardButton />}
          <ShareRow />
          {result.allowsShare && (
            <KakaoShareButton
              title={`${meta.label} · ${relationLabel(result.eventType, result.relation)} 축의금`}
              description={
                result.recommended !== null
                  ? `추천 ${result.recommended}만원. 통계·관습 기반 참고용이에요.`
                  : "경조사비 참고 가이드예요."
              }
            />
          )}
        </section>
      )}

      {/* 가이드 카드 — 자사 콘텐츠 순환이 먼저이므로 크로스배너보다 위. 장례 포함. */}
      <GuideCards eventType={result.eventType} />

      {/* 크로스 배너 — 장례 제외. 결혼은 택일(좋은날) 우선 노출. */}
      {!result.isFuneral && <CrossPromo eventType={result.eventType} />}

      {/* CTA */}
      <Link
        href="/"
        className="mt-6 block w-full rounded-2xl bg-ink py-4 text-center text-base font-bold text-paper"
      >
        다른 경조사도 계산하기
      </Link>

      <p className="mt-6 text-center text-[11px] leading-relaxed text-ink-faint">
        본 금액은 통계·관습 기반 참고용이며 정답이 아니에요.
      </p>

      {/* 광고 — 장례 결과 제외. 랜딩에는 없음. */}
      {!result.isFuneral && <PageAds className="mt-8" />}
    </main>
  );
}
