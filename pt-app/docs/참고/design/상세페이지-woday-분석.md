# Woday 실측 분석 + 스킬 선정 (짐노트 상세페이지 준비, 제작 전 단계)

- 작성: 2026-12-02 (KST 11:30 무렵), Claude Code 클라우드 세션
- 입력: `Woday_ONLY_Codex_Skill_Installation_Plan_v3.md` (전부 읽음). 이 문서는 v3의 0-A-6 "미완료 분석"과 6절 산출물을 실제로 실행한 결과다. v3의 내용과 다르면 이 문서의 실측이 우선한다.
- 디자인 출처: **W01 https://www.awwwards.com/sites/woday**, **W02 https://www.woday.app/** 두 페이지뿐. 다른 상세페이지, 갤러리, 템플릿, 검색 결과는 열지 않았다. W02 안의 외부 링크(More products, 제작자 포트폴리오, 결제 페이지, /contact)는 주소만 기록하고 열지 않았다.
- 상태 표기: `MEASURED`(브라우저 계측값) · `OBSERVED`(스크린샷으로 눈으로 확인) · `ESTIMATED`(계측값에서 추론) · `UNKNOWN`(확인 못 함) · `BLOCKED`(접속 실패)
- **상세페이지는 아직 만들지 않았다.** 앱 코드도 고치지 않았다.

---

## 0. 한 줄 결론

1. **W02(공식 페이지)는 실제 브라우저로 전부 측정했다.** 4개 화면 크기, 8개 구역, 글자 스타일 24종, 카드·버튼·칩, 이미지 42개(v3에서 못 연 5종 포함 34종 모두 확인), 등장 애니메이션, hover, FAQ 펼침, 모바일 메뉴까지.
2. **W01(Awwwards)은 5번 시도 모두 실패해서 BLOCKED다.** Awwwards 서버가 이 환경의 연결을 끊는다(같은 시각 woday.app은 정상). W01 내용은 하나도 채우지 않았다.
3. **추가로 설치할 스킬은 없다.** 이 환경에 Playwright 1.63 + Chromium이 이미 있고, 그것만으로 모든 측정이 끝났다. Woday의 움직임은 전부 CSS transition + IntersectionObserver(+ 필요하면 WAAPI)로 만들 수 있는 수준이라 GSAP도 필요 없다(근거는 4절).

---

## 1. 접속 기록 (QA-14, QA-15)

| 출처 | 방법 | 결과 | 판정 |
|---|---|---|---|
| W02 | Playwright Chromium 1.63 (headless), 1440×900 / 1080×810 / 810×1080 / 390×844, DPR 1 | HTTP 200, 로드 2.7초, 페이지 높이 13,760px(1440) | MEASURED |
| W02 이미지 | framerusercontent.com 직접 | 200. v3의 BLOCKED 5종(U01~U05) 포함 34종 전부 열림 | MEASURED |
| W02 하단 'Featured on' 배지 2개 | 외부 호스트(trymacapps.com, macpip.com) | 허용 목록 밖이라 안 불러옴. 디자인 출처 범위 밖의 다른 사이트 배지이므로 열지 않음 | BLOCKED(범위 밖) |
| W01 | curl 3회, Playwright 2회, WebFetch 1회 | 연결 끊김(reset) / HTTP 502 'upstream request failed' / robots.txt 못 읽음 | **BLOCKED** |

- 증거: `evidence/W01/접속-실패-기록.txt`, `evidence/W02/measurements/*.json`
- 처음엔 이 클라우드 환경 네트워크가 세 호스트를 모두 막고 있었다(403). 이현아님 승인으로 기본 환경 허용 목록에 woday.app, framerusercontent.com, framer.com, events.framer.com, fonts.gstatic/googleapis, awwwards.com, assets.awwwards.com을 더했다. 같은 내용의 새 환경 'business-agent-lab (Woday 분석)'도 만들어 두었다.
- **W01을 풀 방법**(이현아님이 고를 것): (가) 이현아님 PC를 연결해 PC의 브라우저로 열기, (나) Awwwards 페이지를 직접 열어 화면 캡처·영상을 보내 주기. 보내 주면 출처(W01)와 날짜를 붙여 증거로만 쓴다.

---

## 2. W02 페이지 구조 (실측)

만든 도구: **Framer** (`<meta name="generator" content="Framer f0b0ee4">`, 스크립트 `framerusercontent.com/sites/.../script_main.mjs`). MEASURED. GSAP, Lottie, Rive, Three.js, canvas, video, iframe: **없음** (window 전역·DOM 검사, canvas 0개, video 0개). MEASURED.

반응형 분기점(CSS @media에서 읽음, MEASURED): **데스크톱 ≥1200px / 태블릿 810~1199px / 폰 ≤809px**. 아이패드 9세대 가로(1080)와 세로(810) 둘 다 '태블릿' 레이아웃이다.

| REF | 구역(Framer 이름) | 1440 기준 위치·크기 | 구성 | 스크린샷 |
|---|---|---|---|---|
| REF-01 | 상단 바(fixed) | y0, 1440×80, 안쪽 1200 | 로고(40px 아이콘 r10 + 'Woday' 20/700) · 가운데 메뉴 4개(16/400 흰색, 간격 20) · 오른쪽 흰 알약 버튼 120×40 | desktop-1440/01-* |
| REF-02 | Hero `#home` | y0~1379 | 검은 바탕 위 **흰 큰 카드 1200×1269, 모서리 60px**, 안쪽 위 60·옆 30·아래 0. 앱 아이콘 80 → 작은 제목 → 큰 제목 80px → 설명 → 별 5개 + 사용자 수 → 검은 알약 CTA 209×52 → 작은 안내 3개 → 제품 화면 1000×656(카드 아래 끝에서 잘림) | 01-Hero-* |
| REF-03 | 상 배지 줄 | 카드 아래 | 동그란 수상 배지 4개(약 90px) | 01-Hero-2 |
| REF-04 | Featured `#features` 1부 | y1379~ | 검은 바탕, 아이콘 80 + 흰 30px 문장 2줄 + 흰 타일 80×80(r20) 3개 + 작은 회색 안내 | 02-* |
| REF-05 | Featured 2부 카드 | 1200×1136, r60 | 작은 제목 20/600 회색 → 큰 제목 60px → 설명 → 회색 칩 5개 → 제품 화면 1000×656 | 02-* |
| REF-06 | 연동 앱 줄 | 카드 아래 검은 바탕 | 흰 30px 문장 + 앱 아이콘 6개(1줄, 이름 포함) + 2줄째 6개는 **투명도 0.2 + 'soon'** | 02-*-3 |
| REF-07 | Features: 캘린더 카드 | 1200×760, r60, **가로 배치** | 왼쪽 글(작은 제목·큰 제목·설명·칩 4개·캐릭터 180px) / 오른쪽 제품 화면 1000×656이 카드 오른쪽 밖으로 넘쳐 잘림 | 03-Features-1 |
| REF-08 | Features: 작은 카드 3개 | 각 387×533, r40, 패딩 40, 간격 20 | 아이콘 타일 56(r16, #f5f5f5) → 작은 제목 → 30px 제목 → 설명 → 칩 | 03-Features-2 |
| REF-09 | Features: AI 카드 | 1200×1040 | 글 + 오른쪽 위 캐릭터 277 + 아래 넓은 제품 화면 1080×544 | 03-Features-2,3 |
| REF-10 | Features: 할 일 카드 | 1200×930 | 글 + 오른쪽 캐릭터 277 + 아래 제품 화면 1000×656 | 03-Features-3,4 |
| REF-11 | Features: 노트 카드 | 1200×830, 가로 | 왼쪽 글 + 캐릭터 180 / 오른쪽 제품 화면 1032×677(넘쳐 잘림) | 03-Features-4,5 |
| REF-12 | Features: 빠른 실행 카드 | 1200×552, 가로 | 왼쪽 제품 화면 640×403 / 오른쪽 글. **v3의 'ASSET-05 귀속 미확인' → 빠른 실행 카드 안 왼쪽 이미지로 확인** | 03-Features-5,6 |
| REF-13 | Pricing `#pricing` | 패딩 100 | 카드 없이 검은 바탕에 흰 60px 제목, 설명 → **카드 위로 캐릭터가 걸쳐 앉은 그림(237×171, 50px 위로 이동)** → 흰 가격 카드 400×604 r30 패딩 40 | 04-Pricing-* |
| REF-14 | CTA | 1200×1086, r60 | 제목·설명·CTA → 큰 캐릭터 493 → 제품 화면 1000×656이 캐릭터 앞에 겹쳐 아래에서 잘림 | 05-CTA-* |
| REF-15 | FAQ `#faq` | 패딩 100, 가로 | 왼쪽: 흰 60px 제목, 설명, 반투명 알약 버튼, 캐릭터 180 / 오른쪽: 질문 13개, 각 500 폭 r20 배경 흰색 5% | 06-FAQ-* |
| REF-16 | Featured on | 348 높이 | 흰 26px 제목 + 외부 배지 2개(못 불러옴) | 07-* |
| REF-17 | Footer | 4열: 소개·Menu·Navigation·More products | 아래에 **아주 큰 캐릭터(887×887, lazy)가 페이지 끝에서 잘려 윗부분만 보임** | 08-* |

**공통 리듬(MEASURED)**: 바깥 구역 패딩 30, 카드끼리 간격 60, 큰 카드 폭 1200·모서리 60·패딩 60, 카드 안 요소 간격 40, 작은 카드 모서리 40. 바탕은 검정 #000, 카드는 흰색 #FFF, 회색 칩 #F5F5F5.

---

## 3. 디자인 토큰 (1440, MEASURED)

### 3-1. 글꼴
불러온 글꼴 4개: **Inter 700, Inter Display 400/600/700**. 다른 글꼴 없음.

| 역할 | 글꼴 | 크기/행간/자간 | 굵기 | 색 |
|---|---|---|---|---|
| Hero 큰 제목 | Inter Display | 80 / 84 / -3.2px (-4%) | 700 | #000 |
| 가격 숫자 | Inter Display | 80 / 80 / -3.2 | 700 | #000 |
| 구역 큰 제목 | Inter Display | 60 / 64.8 / -2.4 (-4%) | 700 | #000(흰 카드) · #FFF(검정 바탕) |
| 검정 바탕 문장, 작은 카드 제목 | Inter | 30 / 42 / -1.2 | 700 | #FFF / #000 |
| 작은 제목(눈썹 글) | Inter Display | 20 / 28 / -0.4 | 600 | #666 |
| 설명 | Inter Display | 20 / 32 | 400 | #757575 |
| FAQ 질문 | Inter | 18 / 25.2 / -0.72 | 700 | #FFF |
| 칩·아이콘 이름 | Inter Display | 16 / 22.4 / -0.32 | 600 | #666 (칩) · #FFF |
| 메뉴 | Inter Display | 16 / 24 | 400 | #FFF |
| CTA 글 | Inter Display | 16 / 22.4 | 600 | #FFF (검은 버튼) |
| 작은 안내 | Inter Display | 14 / 22.4 | 400 | #757575 |

자간은 큰 글씨일수록 크기의 -4%(80→-3.2, 60→-2.4, 30→-1.2), 20px은 -2%. ESTIMATED(규칙성은 측정값에서 계산).

### 3-2. 반응형 크기 변화 (MEASURED)

| | 1440 | 1080 / 810 (태블릿) | 390 (폰) |
|---|---|---|---|
| Hero 제목 | 80/84 | 64/67.2 | 40/42 |
| 구역 제목 | 60 | 44 | 32 |
| 설명 | 20/32 | 18/28.8 | 17/27.2 |
| 큰 카드 | 1200, r60, 패딩 60 | 화면-60, r60, 패딩 40 | 358, **r30**, 패딩 30·24 |
| 가로 카드(캘린더·노트·빠른 실행) | 가로 | 세로로 쌓임 | 세로 |
| 작은 카드 3개 | 3열 387 | 1열 전체 폭 | 1열 |
| 메뉴 | 글자 4개 + 버튼 | **햄버거 40×40** | 햄버거 |
| 페이지 높이 | 13,760 | 15,037 / 15,120 | 15,156 |
| 가로 넘침 | 없음 | 없음 | 없음 |

### 3-3. 카드·버튼·칩 (MEASURED)

| 요소 | 크기 | 모서리 | 배경 | 패딩 |
|---|---|---|---|---|
| 큰 카드 | 1200 폭 | 60 | #FFF | 60 |
| 작은 카드 | 387×533 | 40 | #FFF | 40 |
| 가격 카드 | 400×604 | 30 | #FFF | 40 |
| 가격 안 강조 줄 | 320×54 | 14 | #F5F5F5 | 16 |
| 칩(Tag) | 높이 38 | 120(알약) | #F5F5F5 | 8·16 |
| 앱 타일 | 80×80 | 20 | #FFF | 10 |
| 아이콘 타일 | 56×56 | 16 | #F5F5F5 | 0 |
| 큰 버튼(Large Pill) | 높이 52 | 30 | #000 (FAQ 쪽은 흰색 10%) | 15·20 |
| 작은 버튼(Medium) | 높이 40 | 30 | #FFF | 10·15 |
| FAQ 줄 | 500×65(두 줄이면 90) | 20 | 흰색 5% → 열면 10% | 0·20, 질문 왼쪽 40 |

그림자, 테두리, 블러(backdrop-filter)는 **하나도 없다** (89개 상자 전부 검사). MEASURED.

---

## 4. 움직임 (MEASURED, 프레임 단위 기록)

Woday의 움직임은 **JS가 매 프레임 inline style(opacity, transform)을 바꾸는 방식**이다(Framer 런타임). `document.getAnimations()`에는 아무것도 안 잡힌다. CSS transition 값도 비어 있다.

| MOT | 효과 | 실측값 | 짐노트에서 만들 방법 |
|---|---|---|---|
| MOT-01 | Hero 첫 등장 (시간 순서) | 큰 제목 → 100ms 뒤 설명 → +100 별줄 → +50 CTA → +50 앱 아이콘·작은 제목 → +100 안내 3개. 각자 **약 800ms**. 아이콘·작은 제목은 **위에서(-30px)**, 나머지는 **아래에서(+30px)** 올라오며 투명도 0→1 | CSS transition + `transition-delay` |
| MOT-02 | 스크롤 등장 | 큰 카드·FAQ 줄마다 **투명도 0→1, 아래 30px→0**. 화면에 들어오고 약 120~150ms 뒤 시작, 처음이 빠르고 끝이 느림, 튐 없음, **약 1초 뒤 완전히 멈춤**(250ms 50%, 450ms 83%, 700ms 97%). 한 번 나오면 다시 안 숨음. 같은 때 들어온 줄끼리 시차 없음 | IntersectionObserver + transition `cubic-bezier(0.22,1,0.36,1)` 근사 1s (곡선 근사는 ESTIMATED) |
| MOT-03 | 등장 시작점 | 1136px 카드가 화면 아래에서 약 460px(약 40%) 보였을 때 시작 (20px 간격으로 찾음, 표본 1개) | IO `threshold≈0.4` (ESTIMATED) |
| MOT-04 | 스크롤 연동(pin, scrub, parallax) | **없음**. 13,760px를 150px 간격으로 92번 재며 비교, 위치에 따라 바뀌는 요소 0개 | 필요 없음 |
| MOT-05 | 반복 움직임(캐릭터 흔들기, 흐르는 줄) | **없음**. 6번×500ms 비교 + 스크롤 중 92번 표본에서 변화 0 | 필요 없음 |
| MOT-06 | 버튼 hover | 배경 투명도 1→0.8, 약 60ms 뒤 시작 **약 300ms**, 부드럽게. 위치·크기 변화 없음 | CSS transition 0.3s |
| MOT-07 | 글자 링크 hover | 흰색 → 흰색 80%, **바로**(애니메이션 없음) | CSS |
| MOT-08 | 칩·카드·이미지·FAQ 줄 hover | **변화 없음** (156개 후보 중 바뀐 것 33개는 전부 링크·버튼) | 없음 |
| MOT-09 | FAQ 펼침 | 높이가 바로 바뀌고, 그 변화를 위치·세로 크기로 메꾸는 **레이아웃 애니메이션 약 550ms**(튐 없음), **+ 아이콘이 45° 돌아 ×**, 배경 5%→10%. 여러 개 동시에 열림. 질문 줄은 tabIndex 0(키보드로 갈 수 있음), 초점 테두리 1px | `grid-template-rows: 0fr→1fr` transition 또는 WAAPI, 아이콘 rotate transition |
| MOT-10 | 메뉴 링크 이동 | `#pricing`으로 **바로 점프**(scroll-behavior auto, 부드러운 스크롤 없음) | 기본 앵커 |
| MOT-11 | 태블릿·폰 메뉴 | 햄버거 → 한 프레임에 80→418px로 펼침(애니메이션 없음), 아이콘 ×, 메뉴 글자 가운데 정렬, 전체 폭 흰 Download 알약 | CSS + 작은 JS |
| MOT-12 | 움직임 줄이기 설정 | `prefers-reduced-motion: reduce`에서도 등장 전 투명도 0 그대로(Woday는 따로 처리 안 하는 것으로 보임) | 짐노트는 reduce면 바로 보이게 (QA-08) |

증거: `evidence/W02/measurements/motion.json`, `frames.json`, `hover.json`, `faq-hover-click-frames.txt`, `menu-frames.txt`, `interaction/*.png`

---

## 5. 이미지 자산 34종 (W02가 실제로 띄우는 것, MEASURED)

`evidence/W02/자산-34종-한눈에(분석용-재사용금지).png` 한 장에 모았다. **분석 증거로만 쓰고 상세페이지에는 절대 쓰지 않는다**(QA-19).

| 구분 | 개수 | 어디에, 어떤 크기로 |
|---|---|---|
| 제품 화면 | 8 | Hero·Featured·캘린더·할 일·CTA 1000×656, AI 1080×544, 노트 1032×677, 빠른 실행 640×403. 모두 카드 모서리나 카드 끝에서 잘려 보임 |
| 캐릭터 | 8 | 같은 털 캐릭터의 변형: 기본(아이콘), 선글라스(캘린더·노트 180), 안경+느낌표(AI 277), 웃음+느낌표(할 일 277), 걸터앉기(가격 237×171), 파티(가격 카드 100), 기본 큰 것(CTA 493), 안경(FAQ 180), 아주 큰 잘린 것(푸터 887) |
| 앱 아이콘 | 15 | 연동 앱 12개 + 캘린더·메모·미리 알림 3개 |
| 기타 | 3 | 칩 안 로고 1, 아이클라우드 1, 제작자 사진 1(쓰지 않음) |

**v3 BLOCKED 5종 해소**: U01 = Hero 제품 화면, U02 = 선글라스 캐릭터(캘린더·노트), U03 = 안경 캐릭터(AI), U04 = AI 제품 화면, U05 = 웃는 캐릭터(할 일). 모두 MEASURED.

이미지는 전부 `object-fit: cover`, 정적 webp/png. 마우스·스크롤에 반응하는 이미지 없음.

---

## 6. 짐노트에 옮길 때 대응표 (후보, QA-16·QA-18)

짐노트에 **실제로 있는 기능만** 넣는다. Woday의 로고·글·캐릭터·제품 그림은 가져오지 않는다.

| Woday REF | 짐노트 후보 | 근거가 되는 실제 기능 | 판정 |
|---|---|---|---|
| REF-02 Hero | 짐노트 아이콘 + 한 줄 소개 + '웹앱 열기' 버튼 + 실제 일정 화면 캡처(가상 회원) | 웹앱 https://ihyuna.github.io/business-agent-lab/pt-app/web/ | 후보 |
| REF-03 수상 배지 | **넣지 않음** | 받은 상 없음 | NOT_APPLICABLE |
| 별점·사용자 수 | **넣지 않음** | 실제 수치 없음 | NOT_APPLICABLE |
| REF-05/07 큰 카드 + 칩 + 제품 화면 | 일정, 회원 기록부, 수업 중 화면, 마무리·회원에게 보여 주기 | 웹앱에 있는 화면 | 후보 |
| REF-06 연동 앱 | **넣지 않음**(연동 없음) | — | NOT_APPLICABLE |
| REF-08 작은 카드 3개 | 기록 저장(계정 저장 D135), 두 가지 화면 모양 + 다크 모드, 홈 화면에 추가(PWA) | 웹앱에 있음 | 후보 |
| REF-09 AI 카드 | AI 기록 검색 | 서버 함수는 있으나 API 키를 아직 안 넣어 **실제 작동 미확인** | PENDING |
| REF-12 빠른 실행 | 검색 화면 | 규칙 검색은 작동 | 후보 |
| 캐릭터 변주 | 짐노트 케틀벨 캐릭터 | 새 G 디자인 색을 아직 안 정함 | PENDING |
| REF-13 가격 | **넣지 않음** | 가격 정해지지 않음 | NOT_APPLICABLE |
| REF-15 FAQ | 짐노트 질문(기록은 어디에 저장, 회원 이름 등) | 답은 실제 설정 기준으로 | 후보 |
| REF-16 Featured on | **넣지 않음** | 없음 | NOT_APPLICABLE |

---

## 7. 스킬·MCP 확인과 선정 (QA-20)

**작업 환경**: v3는 Codex(Windows/WSL)를 가정했지만, 이번 분석은 Claude Code 클라우드 세션에서 했다. 이현아님 PC는 이번에 연결되지 않아 PC의 Codex 스킬·REA 상태는 확인하지 못했다(UNKNOWN).

이 환경에 이미 있는 것 (MEASURED):
- 브라우저: Playwright 1.63.0 + Chromium(`/opt/pw-browsers`), Node 22.23
- 스킬: artifact-design, dataviz, docs/pdf/pptx/xlsx/docx, chrome-browser, built-in-browser 등. **S01~S07 중 설치된 것은 없음**(`~/.claude/skills`, `~/.agents/skills`, `~/.codex/skills`, 저장소 `.agents/` 확인)
- MCP: Figma, HyperFrames, Claude Docs, Supabase, Claude in Chrome(연결된 브라우저 없음)
- 짐노트 웹앱 스택: 바닐라 JS + CSS(`pt-app/src/`), 애니메이션 라이브러리 없음

| ID | 스킬 | 결정 | 근거 |
|---|---|---|---|
| S01 | playwright (OpenAI) | **SKIP_DUPLICATE** | 이미 있는 Playwright로 캡처·좌표·스타일·프레임 기록까지 다 함 |
| S02 | frontend-design | **SKIP_NOT_NEEDED** | 토큰을 3절에서 다 잰 상태. 다른 미적 방향을 제안할 위험만 있음 |
| S03 | REA | **SKIP_NOT_NEEDED** | 공개 페이지라 DOM·inline style을 바로 읽음. 움직임도 프레임 단위로 잡힘 |
| S04 | rea-websites | **SKIP_NOT_NEEDED** | 이 문서의 기록 양식이 같은 역할 |
| S05 | GSAP 스킬들 | **SKIP_NOT_NEEDED** | 4절: pin·scrub·스크롤 연동·반복·타임라인 없음. 등장·hover·펼침만 있음 → CSS/IO/WAAPI로 충분 |
| S06 | agent-browser | **SKIP_DUPLICATE** | Playwright와 같은 일 |
| S07 | webapp-testing | **SKIP_DUPLICATE** | 저장소에 이미 `node pt-app/test/web.js`(Playwright) 있음 |

**정리: 새로 설치할 스킬 0개.** 다시 볼 조건: W01에서 Woday 영상·인터랙션 사례가 나왔는데 그게 스크롤 연동(pin/scrub)이거나 복잡한 타임라인이면 그때 S05 중 필요한 것만.

---

## 8. 검증 기준 (구현할 때 쓸 것, 지금은 NOT_RUN)

| ID | 기준 | 측정 방법 |
|---|---|---|
| QA-03 | 같은 화면 크기에서 카드 폭·모서리·패딩이 3절 값과 ±4px | Playwright getBoundingClientRect / computed style |
| QA-04 | 글자 크기·행간·자간이 3-1 표 비율과 같음(글꼴은 짐노트 글꼴) | computed style |
| QA-05 | 등장 애니메이션: 시작 ≤200ms, 97% 도달 700±100ms, 위로 30px | rAF 프레임 기록(이번 스크립트 재사용) |
| QA-06 | 스크롤 연동 효과 0개(Woday와 같게) | 150px 간격 표본 비교 |
| QA-07 | 1440 / 1080×810 / 810×1080 / 390에서 가로 넘침 0, 분기점 1200·810 | scrollWidth 비교 |
| QA-08 | reduced-motion이면 모두 바로 보임(Woday보다 낫게) | reducedMotion 'reduce' |
| QA-18 | 없는 기능·수치·상 0건 | 6절 대응표와 대조 |
| QA-19 | Woday 이미지·문구 재사용 0건 | 자산 해시 비교 |

---

## 9. 아직 못 한 것 (숨기지 않음)

- **W01 전체**: BLOCKED. Awwwards의 Woday 이미지·영상·요소·점수·태그 0건 확인.
- 실제 iPad Safari, 실제 폰: 브라우저 크기만 흉내 냄.
- 등장 곡선의 정확한 함수(spring 값): 모양과 시간만 측정, 수식은 ESTIMATED.
- 등장 시작점(40%)은 표본 1개.
- 'Featured on' 배지 2개, 결제·문의·업데이트 페이지: 범위 밖이라 안 봄.
- 이현아님 PC의 Codex 스킬·REA 상태: UNKNOWN.

## 10. 파일

- 이 문서: `jimnote/상세페이지-woday/01-Woday-실측-분석-스킬선정.md`
- 스크린샷: `evidence/W02/desktop-1440/`(20장), `ipad-1080x810/`, `ipad-810x1080/`, `phone-390/`, 전체 페이지 4장, `interaction/`(FAQ 3장, 메뉴, 반응형 비교)
- 측정값: `evidence/W02/measurements/`(JSON 9개 + 프레임 기록 2개)
- 측정 스크립트: `scripts/`(다시 재려면 `node scripts/meas.js 1440 900 d`)
- W01: `evidence/W01/접속-실패-기록.txt`
