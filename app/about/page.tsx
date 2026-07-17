import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "소개",
  description:
    "축의금 계산기는 경조사 유형과 관계·상황을 고르면 통계·관습 기반 추천 금액과 매너 팁을 알려주는 참고용 서비스입니다.",
};

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-md px-5 py-8">
      <header className="mb-6">
        <Link href="/" className="text-sm text-ink-faint">
          ← 홈으로
        </Link>
        <h1 className="mt-3 text-3xl font-extrabold text-ink">축의금 계산기 소개</h1>
      </header>

      <section className="space-y-5 text-[15px] leading-relaxed text-ink-soft">
        <p>
          <b className="text-ink">축의금 계산기</b>는 결혼·장례·돌잔치·개업·환갑
          같은 경조사에서 <b className="text-ink">얼마를 내야 할지</b> 고민될 때,
          관계의 가까운 정도와 참석·호텔·동반·품앗이 여부만 골라 추천 금액과 적정
          범위, 근거, 매너 팁을 알려 드리는 서비스예요.
        </p>
        <p>
          모든 금액은 통계와 관습을 바탕으로 한 <b className="text-ink">결정적
          계산</b>이라, 같은 선택에는 항상 같은 결과가 나와요. 실시간 인공지능
          호출 없이 미리 정해진 규칙과 문구로 만들어져 언제나 빠르게 완성돼요.
        </p>

        <div className="paper-card p-5">
          <h2 className="mb-2 text-base font-semibold text-ink">참고용 안내</h2>
          <p className="text-sm">
            여기서 제시하는 금액은 <b>통계·관습 기반 참고용이며 정답이 아니에요.</b>{" "}
            마지막은 상대와의 관계와 본인의 형편에 맞춰 정하는 것이 가장 좋아요.
            장례(조의)는 유머 없이 실용 정보만 차분하게 제공해요.
          </p>
        </div>

        <div className="paper-card p-5">
          <h2 className="mb-2 text-base font-semibold text-ink">개인정보 보호</h2>
          <p className="text-sm">
            이름·생년월일 같은 개인정보는 <b>아예 입력받지 않아요.</b> 고른 선택값만
            URL에 담겨 결과가 만들어지고, 회원가입이나 데이터베이스가 없어요. 자세한
            내용은{" "}
            <Link href="/privacy" className="text-primary underline underline-offset-2">
              개인정보처리방침
            </Link>
            에서 확인할 수 있어요.
          </p>
        </div>

        <p className="pt-2 text-center text-sm text-ink-faint">
          만든 곳: EDEN APPWORKS · fineboll 연구소
        </p>
      </section>
    </main>
  );
}
