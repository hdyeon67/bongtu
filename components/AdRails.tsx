"use client";

import { AdFit } from "./AdFit";
import {
  ADFIT_UNIT_PC_LEFT,
  ADFIT_UNIT_PC_RIGHT,
  ADFIT_UNIT_MOBILE,
} from "@/lib/config/flags";

/**
 * PC 좌·우 세로 사이드 광고(160×600). xl(1280px) 이상에서만 노출.
 * 단위 ID가 없으면 렌더하지 않는다.
 * ※ 이 컴포넌트는 광고 허용 페이지(장례 제외 결과·가이드)에서만 삽입한다.
 *    랜딩·장례 결과에는 삽입하지 않는다(호출부에서 제어).
 */
export function AdRails() {
  if (!ADFIT_UNIT_PC_LEFT && !ADFIT_UNIT_PC_RIGHT) return null;
  return (
    <>
      <div className="pointer-events-none fixed inset-y-0 left-0 z-30 hidden items-center pl-3 xl:flex">
        <div className="pointer-events-auto">
          <AdFit unit={ADFIT_UNIT_PC_LEFT} width={160} height={600} />
        </div>
      </div>
      <div className="pointer-events-none fixed inset-y-0 right-0 z-30 hidden items-center pr-3 xl:flex">
        <div className="pointer-events-auto">
          <AdFit unit={ADFIT_UNIT_PC_RIGHT} width={160} height={600} />
        </div>
      </div>
    </>
  );
}

/** 모바일 하단 가로 배너(320×100). xl 미만에서만, 본문 하단 흐름에 배치. */
export function AdBottomMobile({ className = "" }: { className?: string }) {
  if (!ADFIT_UNIT_MOBILE) return null;
  return (
    <div className={`xl:hidden ${className}`}>
      <AdFit unit={ADFIT_UNIT_MOBILE} width={320} height={100} />
    </div>
  );
}

/** 광고 허용 페이지용 묶음 — 사이드 레일 + 모바일 하단 배너(2슬롯 이내). */
export function PageAds({ className = "" }: { className?: string }) {
  return (
    <>
      <AdRails />
      <AdBottomMobile className={className} />
    </>
  );
}
