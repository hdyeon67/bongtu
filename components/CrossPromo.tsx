"use client";

// 크로스 프로모션 배너 — config(PROMOS) 배열로 관리. 앱 추가 시 config 만 갱신.
// ⚠️ 장례 결과에는 렌더하지 않는다(호출부에서 제외).
import { promosFor } from "@/lib/config/promos";
import { track } from "@/lib/analytics";
import type { EventType } from "@/lib/bongtu-engine";

export function CrossPromo({ eventType }: { eventType: EventType }) {
  const promos = promosFor(eventType);
  if (promos.length === 0) return null;
  return (
    <section className="mt-8 w-full">
      <p className="mb-2 text-center text-sm font-medium text-ink-faint">
        이런 것도 궁금하다면
      </p>
      <div className="space-y-2">
        {promos.map((p) => (
          <a
            key={p.id}
            href={p.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("cross_banner_click", { target_app: p.id })}
            className="paper-card flex items-center gap-3 px-4 py-3 transition hover:border-ink/40"
          >
            <span
              className="flex size-9 items-center justify-center rounded-lg text-xl"
              style={{ backgroundColor: `${p.color}1a` }}
              aria-hidden
            >
              {p.emoji}
            </span>
            <span className="flex-1">
              <span className="block text-sm font-semibold text-ink">{p.title}</span>
              <span className="block text-xs text-ink-faint">{p.desc}</span>
            </span>
            <span className="text-ink-faint" aria-hidden>
              ›
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
