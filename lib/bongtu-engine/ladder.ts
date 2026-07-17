// 홀수 단위 스냅 사다리 — 결과 금액을 관습적인 계열로 스냅한다.
//
// LADDER 는 3·5·7·10·15·20·30·50 (만원). 모든 rung 의 만원 표기에 숫자 4·9 가
// 없으므로, 스냅 결과에는 4·9 가 구조적으로 등장하지 않는다(4=死 회피 관습).

/** 스냅 대상 금액 사다리(만원, 오름차순). 4·9 미포함. */
export const LADDER = [3, 5, 7, 10, 15, 20, 30, 50] as const;

const LADDER_MIN = LADDER[0];
const LADDER_MAX = LADDER[LADDER.length - 1];

/**
 * 가장 가까운 rung 으로 스냅. 동점이면 위 rung(과소 회피).
 * 하한 미만 → 최소 rung, 상한 초과 → 최대 rung 로 클램프.
 */
export function snapToLadder(man: number): number {
  if (man <= LADDER_MIN) return LADDER_MIN;
  if (man >= LADDER_MAX) return LADDER_MAX;
  let best: number = LADDER_MIN;
  let bestDist = Infinity;
  for (const rung of LADDER) {
    const dist = Math.abs(rung - man);
    // 더 가깝거나, 동점이면 더 큰 rung(오름차순 순회이므로 나중 값이 큼)
    if (dist < bestDist || (dist === bestDist && rung > best)) {
      best = rung;
      bestDist = dist;
    }
  }
  return best;
}

/**
 * 한 단계 하향 — 주어진 값보다 작은 가장 큰 rung(불참 "한 단계 하향").
 * 최소 rung 이하이면 최소 rung 으로 클램프.
 */
export function stepDown(man: number): number {
  let prev: number = LADDER_MIN;
  for (const rung of LADDER) {
    if (rung < man) prev = rung;
    else break;
  }
  return prev;
}

/** min ≤ rec ≤ max 를 강제(min/max 뒤집힘도 정렬). */
export function clampRange(
  min: number,
  rec: number,
  max: number,
): { min: number; rec: number; max: number } {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  const r = Math.max(lo, Math.min(hi, rec));
  return { min: lo, rec: r, max: hi };
}
