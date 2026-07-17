import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { Footer } from "@/components/footer";
import { AnalyticsProvider } from "@/components/AnalyticsProvider";
import { siteUrl } from "@/lib/config/site";
import { ADS_ENABLED, ADSENSE_CLIENT } from "@/lib/config/flags";

const SITE_URL = siteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "축의금 계산기 · 경조사비 얼마 낼까",
    template: "%s · 축의금 계산기",
  },
  description:
    "결혼·장례·돌잔치·개업·환갑 경조사비, 관계와 상황만 고르면 3초 만에 추천 금액과 범위·근거·매너 팁까지. 통계·관습 기반 참고용 계산기예요. 개인정보를 저장하지 않아요.",
  openGraph: {
    type: "website",
    siteName: "축의금 계산기",
    title: "축의금 계산기 · 경조사비 얼마 낼까",
    description:
      "관계와 상황만 고르면 3초 만에 추천 금액과 범위·근거·매너 팁까지. 통계·관습 기반 참고용.",
    // 홈/기본 공유 미리보기(카톡 등). 없으면 이미지 없이 밋밋하게 뜬다.
    images: ["/api/og"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"
        />
      </head>
      <body className="min-h-screen bg-paper text-ink antialiased">
        <AnalyticsProvider />
        {/* 애드센스 계정 스크립트(키 있고 ADS_ENABLED 일 때만). 랜딩·장례 결과의
            실질 슬롯은 넣지 않는다 — 슬롯은 광고 허용 페이지에서만 렌더한다. */}
        {ADS_ENABLED && (
          <Script
            id="adsbygoogle-init"
            async
            strategy="afterInteractive"
            crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          />
        )}
        {children}
        <Footer
          logoSrc={null}
          links={[
            { label: "경조사 가이드", href: "/guide" },
            { label: "소개", href: "/about" },
            { label: "개인정보처리방침", href: "/privacy" },
          ]}
          note="본 금액은 통계·관습 기반 참고용이며 정답이 아니에요 · 개인정보를 저장하지 않아요"
        />
      </body>
    </html>
  );
}
