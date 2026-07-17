// 근거 문구 — ReasonCode → 사람이 읽는 한 줄. 결과의 "왜 이 금액인지" 설명.
//
// 톤: 정보성·정중. 금액을 정답처럼 단정하지 않는다("~가 일반적입니다"·"참고"
// 뉘앙스). 장례 맥락에서도 쓰이므로 느낌표·이모지 없이 건조하게 쓴다.

import type { ReasonCode } from "@/lib/bongtu-engine";

export const REASON_TEXT: Record<ReasonCode, string> = {
  BASE_BAND:
    "관계와 경조사 유형을 기준으로 통계·관습상 무난한 범위를 잡았습니다.",
  PREMIUM_VENUE:
    "호텔·고급 예식장은 식대(2025년 평균 약 8.5만 원)를 고려해 조금 높여 잡았습니다.",
  ABSENT_STEP_DOWN:
    "참석이 어려운 경우, 관례상 한 단계 낮춰 잡는 편입니다.",
  PLUS_ONE:
    "동반 1인 참석은 늘어나는 식대를 감안해 기본에서 더해 잡았습니다.",
  RECIPROCAL_FIRST:
    "과거에 받은 금액이 있다면, 그 금액에 맞추는 것이 가장 무난합니다.",
  RECIPROCAL_MATCH:
    "이전에 받으셨던 금액에 맞춰 제안했습니다.",
  ODD_SNAP:
    "금액은 3·5·7·10·15·20 같은 관습적인 단위로 맞췄습니다(4·9는 피하는 편).",
  DIRECT_FAMILY_GUIDANCE:
    "직계 가족의 조의는 상황에 따라 크게 다르므로, 가족과 상의해 정하는 것이 좋습니다.",
  OPENING_GIFT_ALT:
    "개업은 축하금 대신 화환이나 실용적인 선물로 대신하기도 합니다.",
};
