// 크로스 프로모션 대상 앱 목록 (config 배열).
// 앱이 늘면 항목만 추가하면 결과 페이지 하단 배너가 자동 노출된다.
// href 는 안정 커스텀 도메인(fineboll.com 서브도메인)을 쓴다.
// ⚠️ 장례 결과 페이지에는 크로스 배너를 노출하지 않는다(호출부에서 제외).

import type { EventType } from "@/lib/bongtu-engine";

export interface PromoApp {
  id: string;
  emoji: string;
  title: string;
  desc: string;
  href: string;
  /** 배너 배경 힌트 컬러 */
  color: string;
}

export const PROMOS: PromoApp[] = [
  {
    id: "goodday",
    emoji: "📅",
    title: "예식 날짜 잡아야 한다면?",
    desc: "생년월일로 보는 택일, 좋은날",
    href: "https://goodday.fineboll.com",
    color: "#2f9e7d",
  },
  {
    id: "saju",
    emoji: "🔮",
    title: "내 사주가 궁금하다면?",
    desc: "생년월일로 보는 사주풀이",
    href: "https://saju.fineboll.com",
    color: "#7c5cff",
  },
  {
    id: "chemicheck",
    emoji: "💞",
    title: "궁합도 궁금하다면?",
    desc: "이름과 생년월일로 보는 케미체크",
    href: "https://chemicheck.fineboll.com",
    color: "#ff5db1",
  },
  {
    id: "bujeok",
    emoji: "🧧",
    title: "행운이 필요하다면?",
    desc: "소원 골라 뽑는 행운부적",
    href: "https://bujeok.fineboll.com",
    color: "#ff5b3a",
  },
];

/**
 * 유형별 배너 순서. 결혼 결과에는 택일(좋은날)을 우선 노출(결혼 준비 시너지).
 * 그 외에는 기본 순서. (PROMOS 첫 항목이 이미 goodday 이므로 결혼은 기본,
 * 비결혼은 goodday 를 뒤로 돌려 사주를 앞세운다.)
 */
export function promosFor(eventType: EventType): PromoApp[] {
  if (eventType === "wedding") return PROMOS;
  const goodday = PROMOS.filter((p) => p.id === "goodday");
  const rest = PROMOS.filter((p) => p.id !== "goodday");
  return [...rest, ...goodday];
}
