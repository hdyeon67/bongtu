// URL 공유용 선택값 인코딩 (DB 없이 결과 URL 생성).
//   경조사 선택값(유형·관계·상황 토글)을 JSON → UTF-8 → base64url 로 인코딩해
//   ?d= 에 싣는다. 개인정보(이름·생년월일)는 담지 않는다 — 선택값뿐.
//   서버(결과/OG)·클라이언트 양쪽에서 동작하도록 Buffer/btoa 의존 없이
//   TextEncoder/TextDecoder + 수동 base64url 코덱을 사용한다.

import {
  isEventType,
  isValidRelation,
  type BongtuInput,
  type EventType,
  type RelationId,
} from "@/lib/bongtu-engine";

/** 공유 페이로드(짧은 키) — 기본값(참석=1 등)은 생략해 URL 을 짧게 유지. */
export interface SharePayload {
  /** eventType */
  e: EventType;
  /** relation */
  r: RelationId;
  /** attend (0=불참). 생략 시 참석. */
  a?: 0;
  /** premiumVenue (1=호텔). */
  p?: 1;
  /** plusOne (1=동반). */
  o?: 1;
  /** reciprocal (1=받은 적 있음). */
  c?: 1;
  /** receivedManwon (품앗이 기준액). */
  m?: number;
}

const B64URL =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const B64URL_LOOKUP: Record<string, number> = Object.fromEntries(
  [...B64URL].map((c, i) => [c, i]),
);

function bytesToBase64Url(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : undefined;
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : undefined;
    out += B64URL[b0 >> 2];
    out += B64URL[((b0 & 0x03) << 4) | ((b1 ?? 0) >> 4)];
    if (b1 === undefined) break;
    out += B64URL[((b1 & 0x0f) << 2) | ((b2 ?? 0) >> 6)];
    if (b2 === undefined) break;
    out += B64URL[b2 & 0x3f];
  }
  return out;
}

function base64UrlToBytes(str: string): Uint8Array {
  const clean = str.replace(/[^A-Za-z0-9\-_]/g, "");
  const bytes: number[] = [];
  for (let i = 0; i < clean.length; i += 4) {
    const c0 = B64URL_LOOKUP[clean[i]];
    const c1 = B64URL_LOOKUP[clean[i + 1]];
    const c2 = clean[i + 2] !== undefined ? B64URL_LOOKUP[clean[i + 2]] : undefined;
    const c3 = clean[i + 3] !== undefined ? B64URL_LOOKUP[clean[i + 3]] : undefined;
    bytes.push((c0 << 2) | (c1 >> 4));
    if (c2 === undefined) break;
    bytes.push(((c1 & 0x0f) << 4) | (c2 >> 2));
    if (c3 === undefined) break;
    bytes.push(((c2 & 0x03) << 6) | c3);
  }
  return new Uint8Array(bytes);
}

/** 입력 → 페이로드(기본값 생략). */
export function toPayload(input: BongtuInput): SharePayload {
  const p: SharePayload = { e: input.eventType, r: input.relation };
  if (input.attend === false) p.a = 0;
  if (input.premiumVenue) p.p = 1;
  if (input.plusOne) p.o = 1;
  if (input.reciprocal) p.c = 1;
  if (typeof input.receivedManwon === "number" && Number.isFinite(input.receivedManwon)) {
    p.m = input.receivedManwon;
  }
  return p;
}

/** 페이로드 → 입력(기본값 복원). */
export function fromPayload(p: SharePayload): BongtuInput {
  const input: BongtuInput = { eventType: p.e, relation: p.r };
  if (p.a === 0) input.attend = false;
  if (p.p === 1) input.premiumVenue = true;
  if (p.o === 1) input.plusOne = true;
  if (p.c === 1) input.reciprocal = true;
  if (typeof p.m === "number" && Number.isFinite(p.m)) input.receivedManwon = p.m;
  return input;
}

function isValidPayload(v: unknown): v is SharePayload {
  if (!v || typeof v !== "object") return false;
  const p = v as Record<string, unknown>;
  if (typeof p.e !== "string" || !isEventType(p.e)) return false;
  if (typeof p.r !== "string" || !isValidRelation(p.e as EventType, p.r as RelationId)) {
    return false;
  }
  return true;
}

/** 선택값 → base64url 문자열. */
export function encodeSelections(input: BongtuInput): string {
  return bytesToBase64Url(new TextEncoder().encode(JSON.stringify(toPayload(input))));
}

/** base64url 문자열 → 선택값(유효하지 않으면 null). */
export function decodeSelections(
  encoded: string | undefined | null,
): BongtuInput | null {
  if (!encoded) return null;
  try {
    const json = new TextDecoder().decode(base64UrlToBytes(encoded));
    const parsed = JSON.parse(json);
    return isValidPayload(parsed) ? fromPayload(parsed) : null;
  } catch {
    return null;
  }
}

/** 선택값 → 결과 URL 경로(?d=). */
export function resultHref(input: BongtuInput): string {
  return `/result?d=${encodeSelections(input)}`;
}
