# 축의금 계산기 (bongtu)

경조사 유형 + 관계 + 상황을 고르면(입력 3초 컷) 추천 금액·범위·근거·매너 팁을 알려주는
경조사비 가이드 서비스. 검색 유입형 정보 서비스로, 운영비 0원(실시간 AI 호출·DB 없음)을 지향합니다.

- 배포: Cloudflare Workers (OpenNext) · 도메인 `bongtu.fineboll.com`
- 원칙: 결정적 계산(같은 입력 → 같은 결과) · 개인정보 미수집(선택값만 URL `?d=`) · 광고 수익(장례 제외)

## 기술 스택
Next.js 15 (App Router) · TypeScript · Tailwind CSS 3 · Vitest · OpenNext + Cloudflare Workers

## 개발
```bash
npm install
npm run dev        # http://localhost:3000
npm test           # vitest (엔진·문구·공유 인코딩 단위 테스트)
npm run test:watch
npx tsc --noEmit   # 타입체크
```

## 빌드 & 배포 (Cloudflare)
> ⚠️ `cf:deploy` 는 재빌드하지 않습니다. **반드시 `cf:build` 후 `cf:deploy`**.
```bash
npm run build      # (선택) Next 빌드 검증
npm run cf:build   # OpenNext → .open-next/ 생성
npm run cf:deploy  # Cloudflare Workers 배포 (bongtu.fineboll.com)
npm run cf:preview # 로컬에서 워커 런타임 미리보기
```
도메인 라우트는 `wrangler.jsonc` 의 `routes`(`bongtu.fineboll.com`, custom_domain)로 설정돼 있습니다.

## 환경변수 (`.env.example` 참고)
모든 기능은 키가 있을 때만 켜지는 플래그 구조입니다. 키가 없으면 해당 기능은 조용히 미노출.
| 변수 | 용도 |
| --- | --- |
| `PAYMENT_ENABLED` | 결제(미사용, `false` 유지) |
| `NEXT_PUBLIC_ADS_ENABLED` / `NEXT_PUBLIC_ADSENSE_CLIENT` | 애드센스 |
| `NEXT_PUBLIC_ADFIT_UNIT_PC_LEFT` / `_PC_RIGHT` / `_MOBILE` | 카카오 애드핏 슬롯 |
| `NEXT_PUBLIC_KAKAO_JS_KEY` | 카카오톡 공유 |
| `NEXT_PUBLIC_SITE_URL` | 사이트 절대 URL(OG·sitemap) |
| `NEXT_PUBLIC_JOMUN_GUIDE_URL` | 조문 예절 가이드 링크(기본: 앱 내 가이드) |
| `NEXT_PUBLIC_POSTHOG_KEY` / `_HOST` / `NEXT_PUBLIC_CF_BEACON_TOKEN` | 계측 |

## 구조
```
lib/bongtu-engine/   결정적 계산 엔진(금액 매트릭스·보정 규칙·홀수 스냅) + __tests__
lib/copy/            문구 풀(유머 90·매너 팁 40·근거 9) + 시드 선택 로직 + __tests__
lib/share/           선택값 base64url 인코딩(?d=) + __tests__
lib/config/          flags·site·links·promos
lib/content/guides.ts SEO 가이드 6종
lib/labels.ts        UI 라벨·유형 색
app/                 랜딩(/)·결과(/result)·가이드·about·privacy·api/og·sitemap·robots
components/          footer·광고(AdFit/AdRails)·CrossPromo·계측·result/*
```

## 정책 요약
- **장례(조의) 분기**: 유머·공유·광고·크로스배너 전면 제외, "조문 예절 가이드" 링크만. OG도 차분한 톤.
- **광고**: 결과(장례 제외)·가이드 페이지만, 랜딩 없음, 2슬롯 이내. 키 없으면 미노출.
- **크로스배너**: 결혼 결과는 택일(좋은날) 우선. 장례 제외.
- **계측**(`app="bongtu"`): `landing_view`·`calc_complete`·`result_view`·`share_click`·`guide_view`·
  `cross_banner_click`. 금액 결과값·PII 전송 금지(유형·관계 구간만).

## ⚠️ 출시 전 확인
`lib/bongtu-engine/matrix.ts` 의 **기본 금액값은 참고 자료 기반 초안**입니다. 실제 관습에 맞는지
최종 검토 후 조정하세요(조정 시 `boundary.test.ts` 의 골든 앵커값도 함께 갱신).

---
© EDEN APPWORKS · designed & built by eden
