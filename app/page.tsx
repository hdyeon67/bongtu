"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  EVENT_TYPES,
  getRelations,
  type EventType,
  type RelationId,
  type BongtuInput,
} from "@/lib/bongtu-engine";
import { EVENT_SUBTITLE, relationLabel } from "@/lib/labels";
import { resultHref } from "@/lib/share/encode";
import { track, referrerType } from "@/lib/analytics";

/** 유형별 노출할 상황 토글. */
const TOGGLES: Record<
  EventType,
  { attend: boolean; premiumVenue: boolean; plusOne: boolean; reciprocal: boolean }
> = {
  wedding: { attend: true, premiumVenue: true, plusOne: true, reciprocal: true },
  dol: { attend: true, premiumVenue: false, plusOne: true, reciprocal: true },
  hwangap: { attend: true, premiumVenue: false, plusOne: true, reciprocal: true },
  opening: { attend: true, premiumVenue: false, plusOne: false, reciprocal: true },
  funeral: { attend: false, premiumVenue: false, plusOne: false, reciprocal: true },
};

const EVENT_EMOJI: Record<EventType, string> = {
  wedding: "💒",
  funeral: "🕊️",
  dol: "🎈",
  hwangap: "🎉",
  opening: "🌱",
};

export default function LandingPage() {
  const router = useRouter();
  const [eventType, setEventType] = useState<EventType | null>(null);
  const [relation, setRelation] = useState<RelationId | null>(null);
  const [attend, setAttend] = useState(true);
  const [premiumVenue, setPremiumVenue] = useState(false);
  const [plusOne, setPlusOne] = useState(false);
  const [reciprocal, setReciprocal] = useState(false);

  useEffect(() => {
    track("landing_view", { referrer_type: referrerType() });
  }, []);

  function reset() {
    setRelation(null);
    setAttend(true);
    setPremiumVenue(false);
    setPlusOne(false);
    setReciprocal(false);
  }

  function pickType(t: EventType) {
    setEventType(t);
    reset();
  }

  function submit() {
    if (!eventType || !relation) return;
    const input: BongtuInput = { eventType, relation };
    const t = TOGGLES[eventType];
    if (t.attend && !attend) input.attend = false;
    if (t.premiumVenue && premiumVenue) input.premiumVenue = true;
    if (t.plusOne && plusOne) input.plusOne = true;
    if (t.reciprocal && reciprocal) input.reciprocal = true;
    // 계측: 유형 + 관계밴드만(금액·PII 없음)
    track("calc_complete", { event_type: eventType, relation_band: relation });
    router.push(resultHref(input));
  }

  const toggles = eventType ? TOGGLES[eventType] : null;

  return (
    <main className="mx-auto w-full max-w-lg px-5 pb-16 pt-10">
      <header className="mb-8 text-center">
        <h1 className="text-2xl font-bold tracking-tight">축의금 계산기</h1>
        <p className="mt-1.5 text-sm text-ink-soft">
          경조사·관계·상황만 고르면 3초 만에 추천 금액을 알려드려요.
        </p>
      </header>

      {/* STEP 1 — 경조사 유형 */}
      <section className="mb-6">
        <p className="mb-2 text-xs font-semibold text-ink-faint">
          1. 어떤 경조사인가요?
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          {EVENT_TYPES.map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => pickType(e.id)}
              data-selected={eventType === e.id}
              className="pick flex flex-col items-start gap-0.5 px-4 py-3 text-left"
            >
              <span className="text-base font-semibold">
                <span className="mr-1.5" aria-hidden>
                  {EVENT_EMOJI[e.id]}
                </span>
                {e.label}
              </span>
              <span className="text-xs text-ink-faint">
                {EVENT_SUBTITLE[e.id]}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* STEP 2 — 관계 */}
      {eventType && (
        <section className="mb-6 animate-fade-up">
          <p className="mb-2 text-xs font-semibold text-ink-faint">
            2. 상대와의 관계는요?
          </p>
          <div className="flex flex-col gap-2.5">
            {getRelations(eventType).map((rel) => (
              <button
                key={rel}
                type="button"
                onClick={() => setRelation(rel)}
                data-selected={relation === rel}
                className="pick px-4 py-3 text-left text-sm font-medium"
              >
                {relationLabel(eventType, rel)}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* STEP 3 — 상황 토글 */}
      {eventType && relation && toggles && (
        <section className="mb-8 animate-fade-up">
          <p className="mb-2 text-xs font-semibold text-ink-faint">
            3. 상황을 더 알려주세요 (선택)
          </p>
          <div className="flex flex-col gap-2.5">
            {toggles.attend && (
              <ToggleRow
                label="참석하나요?"
                onLabel="참석"
                offLabel="마음만 (불참)"
                value={attend}
                onChange={setAttend}
              />
            )}
            {toggles.premiumVenue && (
              <ToggleRow
                label="호텔·고급 예식장인가요?"
                onLabel="네"
                offLabel="아니요"
                value={premiumVenue}
                onChange={setPremiumVenue}
                disabled={toggles.attend && !attend}
              />
            )}
            {toggles.plusOne && (
              <ToggleRow
                label="동반 1인과 함께 가나요?"
                onLabel="네"
                offLabel="아니요"
                value={plusOne}
                onChange={setPlusOne}
                disabled={toggles.attend && !attend}
              />
            )}
            {toggles.reciprocal && (
              <ToggleRow
                label="예전에 받은 적이 있나요?"
                onLabel="네"
                offLabel="아니요"
                value={reciprocal}
                onChange={setReciprocal}
              />
            )}
          </div>

          <button
            type="button"
            onClick={submit}
            className="mt-6 w-full rounded-2xl bg-ink py-4 text-base font-bold text-paper shadow-popsm transition active:translate-y-px"
          >
            추천 금액 보기
          </button>
        </section>
      )}

      <p className="mt-6 text-center text-[11px] leading-relaxed text-ink-faint">
        본 금액은 통계·관습 기반 참고용이며 정답이 아니에요.
        <br />
        입력값은 서버에 저장되지 않아요.
      </p>
    </main>
  );
}

function ToggleRow({
  label,
  onLabel,
  offLabel,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  onLabel: string;
  offLabel: string;
  value: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div
      className={`paper-card flex items-center justify-between px-4 py-3 ${
        disabled ? "opacity-40" : ""
      }`}
    >
      <span className="text-sm font-medium">{label}</span>
      <div className="flex gap-1.5">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange(true)}
          data-selected={value}
          className="pick px-3 py-1.5 text-xs font-semibold"
        >
          {onLabel}
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange(false)}
          data-selected={!value}
          className="pick px-3 py-1.5 text-xs font-semibold"
        >
          {offLabel}
        </button>
      </div>
    </div>
  );
}
