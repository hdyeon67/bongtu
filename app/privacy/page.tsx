import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description: "축의금 계산기는 개인정보를 수집·저장하지 않습니다.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-md px-5 py-8">
      <header className="mb-6">
        <Link href="/" className="text-sm text-ink-faint">
          ← 홈으로
        </Link>
        <h1 className="mt-3 text-2xl font-bold text-ink">개인정보처리방침</h1>
      </header>

      <section className="space-y-5 text-[15px] leading-relaxed text-ink-soft">
        <div>
          <h2 className="mb-1.5 font-semibold text-ink">1. 수집하는 정보</h2>
          <p>
            축의금 계산기는 회원가입이 없으며 별도의 데이터베이스를 두지 않아요.
            이름·생년월일 같은 개인정보는 <b className="text-ink">입력받지 않고</b>,
            경조사 유형·관계·상황 같은 <b className="text-ink">선택값만</b> 브라우저에서
            결과를 계산하는 데 쓰여요.
          </p>
        </div>
        <div>
          <h2 className="mb-1.5 font-semibold text-ink">2. 결과 공유 방식</h2>
          <p>
            결과는 선택값을 인코딩한 URL(<code className="text-sm">?d=</code>)에만
            담겨요. 링크를 받은 사람은 동일한 결과를 볼 수 있으나, 그 정보가 우리
            서버에 남지는 않아요. 링크를 공유하지 않으면 아무 데도 전달되지 않아요.
          </p>
        </div>
        <div>
          <h2 className="mb-1.5 font-semibold text-ink">3. 광고·분석</h2>
          <p>
            서비스 운영을 위해 광고(Google AdSense·카카오 애드핏)와 방문 통계
            도구(PostHog, Cloudflare Web Analytics)가 사용될 수 있어요. 이때
            비식별 정보(유입 경로, 경조사 유형·관계 구간 등)만 수집하며,{" "}
            <b className="text-ink">금액 결과값이나 개인정보는 전송하지 않아요.</b>
          </p>
        </div>
        <div>
          <h2 className="mb-1.5 font-semibold text-ink">4. 문의</h2>
          <p>운영: EDEN APPWORKS (fineboll 연구소)</p>
        </div>

        <p className="pt-2 text-sm text-ink-faint">최종 갱신: 2026-07-17</p>
      </section>
    </main>
  );
}
