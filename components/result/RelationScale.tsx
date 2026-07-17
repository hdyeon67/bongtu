// 관계별 기준선 스케일 — "왜 이 금액인지"의 설득 장치.
//
// 금액이 납득되지 않는 이유는 비교 대상이 없어서다. 해당 유형의 관계별 기본액을
// 축으로 깔고 내 관계를 진한 점으로 표시하면 한 장으로 설득이 끝난다.
// 데이터는 엔진의 BASE_MATRIX 를 그대로 노출(별도 상수 중복 금지).
// ※ 금액 단정 금지 톤 유지 — "참고 기준" 각주 필수.

import {
  BASE_MATRIX,
  getRelations,
  type EventType,
  type RelationId,
} from "@/lib/bongtu-engine";
import { EVENT_COLOR, relationShort } from "@/lib/labels";

export function RelationScale({
  eventType,
  relation,
}: {
  eventType: EventType;
  relation: RelationId;
}) {
  // 별도 안내(장례 직계)처럼 기본액이 없는 관계는 축에서 제외
  const rels = getRelations(eventType).filter((r) => BASE_MATRIX[eventType][r]);
  if (rels.length < 2) return null;

  const color = EVENT_COLOR[eventType];
  // 첫/마지막 점의 중심까지만 축선을 그린다 (n등분 컬럼의 중앙)
  const edge = `${50 / rels.length}%`;

  return (
    <section className="mt-5">
      <p className="mb-2 text-xs font-semibold text-ink-faint">
        관계별 기준선 (만원)
      </p>
      <div className="paper-card px-4 py-4">
        {/* 라벨 */}
        <div className="flex">
          {rels.map((r) => (
            <div
              key={`l-${r}`}
              className={`flex-1 text-center text-[11px] leading-tight ${
                r === relation ? "font-bold text-ink" : "text-ink-faint"
              }`}
            >
              {relationShort(eventType, r)}
            </div>
          ))}
        </div>

        {/* 축선 + 점 */}
        <div className="relative my-2">
          <span
            className="absolute top-1/2 h-px -translate-y-1/2 bg-border"
            style={{ left: edge, right: edge }}
            aria-hidden
          />
          <div className="relative flex">
            {rels.map((r) => {
              const active = r === relation;
              return (
                <div key={`d-${r}`} className="flex flex-1 justify-center">
                  <span
                    className={`block rounded-full border ${
                      active ? "size-3 border-ink" : "size-2 border-border bg-paper"
                    }`}
                    style={active ? { backgroundColor: color } : undefined}
                    aria-hidden
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* 금액 */}
        <div className="flex">
          {rels.map((r) => (
            <div
              key={`v-${r}`}
              className={`flex-1 text-center text-sm tabular-nums ${
                r === relation ? "font-extrabold text-ink" : "text-ink-faint"
              }`}
            >
              {BASE_MATRIX[eventType][r]!.rec}
            </div>
          ))}
        </div>

        <p className="mt-3 text-center text-[10px] leading-relaxed text-ink-faint">
          진한 점 = 선택한 관계의 기본 기준. 통계·관습 기반 참고 기준이며 상황
          보정 전 금액입니다.
        </p>
      </div>
    </section>
  );
}
