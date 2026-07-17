// 외부/내부 링크 config — env 로 교체 가능한 상수들.
//
// 조문 예절 가이드: 기본값은 앱 내 /guide/장례식-조의금. 추후 fineboll.com 허브의
// 조문 예절 칼럼(10월 발행 예정)이 나오면 NEXT_PUBLIC_JOMUN_GUIDE_URL 로 교체만.

const DEFAULT_JOMUN_GUIDE = "/guide/장례식-조의금";

/** 장례 결과에서 "조문 예절 가이드 보기" 링크가 가리킬 URL. */
export const JOMUN_GUIDE_URL: string =
  process.env.NEXT_PUBLIC_JOMUN_GUIDE_URL?.trim() || DEFAULT_JOMUN_GUIDE;
