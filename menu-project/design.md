# DayPay 디자인 규칙 v1.1 · S01 B안 확정

**Clear & Friendly Finance — 결제 방식 중심의 홈**

S01 기본 홈은 [index.html](index.html)의 `article.b > .screen`과 [style.css](style.css)의 공통 규칙 및 `.b` 재정의를 기준으로 한다. 두 결제 방식에는 같은 블루 경계와 글자 굵기를 사용한다. 잔액은 가장 큰 숫자로, 내역은 흰색 바탕과 얇은 구분선으로 읽히게 한다.

| 표시 | 적용 범위 |
|---|---|
| [확정 B] | 이번에 승인한 S01 기본 화면의 실제 렌더링. 아래 공통 제안보다 우선한다. |
| [문서 토큰] | 실제 B안 값을 재사용할 수 있도록 이름을 붙인 CSS 변수. 현재 스타일시트에는 추가하지 않았다. |
| [유지] | 기존 UX, 와이어프레임 치수 또는 공통 규칙 |
| [제안] | 다른 화면·미구현 상태의 기존 후보. S01에서 사용한 값은 아래 확정표를 따른다. |

시안 번호, 비교 제목, 바깥 배경과 프레임 모서리는 비교 페이지 전용이다. A·C안, S01-A, S06·S13 및 나머지 화면의 디자인은 이번 승인 범위에서 제외한다. 모든 치수는 CSS px, 크기는 테두리 포함이다.

## S01 변경 이력 · v1.0 → B

| 항목 | 기존 문서 | [확정 B] 실제 구현 |
|---|---|---|
| 홈 배경 | 전체 기본색 #F4F6F9 | 위쪽 354px는 #EAF1FF, 이후 #FFFFFF. 경계에서 즉시 전환 |
| 헤더 | 상세 화면용 56px만 정의 | 홈 전용 67px, 좌측 브랜드 마크와 DayPay |
| 잔액 카드 | 316px × 219px | 316px × 218px. 흰색, 반경 20px, 테두리·그림자 없음 |
| 충전 | 좌우 8px, Help 행간 20px | 패딩 0px, 행간 22px. 88px × 44px 유지 |
| 결제 선택 | 라벨·동사·설명 사이 4px, 일반 경계 | 라벨과 동사 두 줄 중앙 정렬, 간격 8px. 블루 경계·동사, 추가 설명 없음 |
| 월 결제액 | 본문 기본 정렬 | 68px 높이, 내부 좌우 16px 추가. 잔액과 같은 x=38px에서 시작 |
| 내역 제목·전체 보기 | 제목 행간 26px, 전체 보기 136px × 45px | 제목 행간 24px. 전체 보기는 내용 폭 × 44px, 보조색 |
| 거래 행 | 클릭 영역 316px × 66px, 상하 11px | 최소 68px, 내부 패딩 0px, 세로 중앙 정렬. 현재 정적 목록 |
| 하단 메뉴 | 높이 60px 제안 | 62px에 상단선 1px 포함. 각 버튼 120px × 61px, 선택선 너비 58% |
| 작은 화면 | 공통 좌우 22px, 결제 버튼 내부 14px | 뷰포트 350px 이하에서는 각각 16px와 8px |

### [확정 B] 정렬과 치수 검증

Chrome에서 비교 페이지의 360px 폭 프레임을 측정했다. 기본 높이는 **67px + 218px + 68px + 61px + 3 × 68px + 62px = 680px**다. 월 결제액은 y=353px에서 끝나고 배경 전환점은 y=354px다. 이 1px 차이까지 현재 구현을 따른다.

- 카드 안쪽 폭은 284px다. 결제 버튼은 각각 137px이고 사이가 10px다. 결제 그룹의 양 끝과 월 결제액의 양 끝을 맞춘다.
- 현행 비교 페이지는 뷰포트 600px 이하에서 프레임 폭을 100%로 확장하되 480px에서 제한한다. 그보다 넓으면 각 시안은 최대 360px다. 최소 높이는 680px다.
- 공통 변수 `--dp-nav-h: 60px`는 현재 홈의 `nav`에 연결되지 않았다. S01을 재사용할 때는 아래 홈 전용 높이를 참조한다. 상세 화면용 `--dp-header-h`도 그대로 유지한다.

### [문서 토큰] S01 전용 CSS 변수

아래 변수는 뒤의 공통 `:root` 토큰과 함께 사용한다. 현재 구현의 지역 변수 `--panel`, `--ink`, `--accent`, `--gap`은 각각 surface, text, action, space-2를 참조한다. 반복값은 의미별로 묶고 직접 입력된 치수에 이름을 부여했다.

```css
:root {
  --dp-home-bg-top: var(--dp-action-soft);
  --dp-home-bg-base: var(--dp-surface);
  --dp-home-bg-stop: 354px;
  --dp-home-bg: linear-gradient(var(--dp-home-bg-top) var(--dp-home-bg-stop), var(--dp-home-bg-base) var(--dp-home-bg-stop));
  --dp-home-gutter: var(--dp-gutter);
  --dp-home-tracking: -0.35px;
  --dp-home-header-h: 67px;
  --dp-home-logo-size: 23px;
  --dp-home-brand-size: 22px;
  --dp-home-brand-weight: 800;
  --dp-home-brand-tracking: -1px;
  --dp-home-balance-tracking: -0.8px;
  --dp-home-balance-row-min: 78px;
  --dp-home-balance-row-pb: 14px;
  --dp-home-choice-color: var(--dp-action);
  --dp-home-choice-border: var(--dp-stroke) solid var(--dp-home-choice-color);
  --dp-home-choice-pad-x: var(--dp-choice-pad);
  --dp-home-choice-pad-y: var(--dp-space-3);
  --dp-home-choice-gap-y: var(--dp-space-2);
  --dp-home-month-h: 68px;
  --dp-home-month-inset: var(--dp-card-pad);
  --dp-home-title-h: 61px;
  --dp-home-title-lh: var(--dp-lh-body);
  --dp-home-more-color: var(--dp-muted);
  --dp-home-more-gap: 6px;
  --dp-home-credit: var(--dp-success);
  --dp-home-divider: var(--dp-stroke) solid var(--dp-line);
  --dp-home-nav-h: 62px;
  --dp-home-active-w: 58%;
  --dp-home-active-h: 2px;
}
@media (max-width: 350px) {
  :root {
    --dp-home-gutter: var(--dp-space-4);
    --dp-home-choice-pad-x: var(--dp-space-2);
  }
}
```

### [확정 B] 컴포넌트 구성과 재사용

서체 목록은 `--dp-font`, 숫자는 `tabular-nums`다. 아래 글자 값은 크기 / 행간 / 굵기 순이다. 기본 글자색은 #172333, 보조색은 #526174, 행동색은 #1856C9다. 표의 선택자는 모두 `.b .screen` 내부 기준이다.

| 컴포넌트 · 선택자 | 구성과 치수 | 표현 규칙 |
|---|---|---|
| HomeHeader · `header` | 좌우 22px, 마크 23px, 간격 8px | DayPay 22px / 24px / 800, 자간 -1px. 블루 마크 내부 흰색 8px |
| BalanceCard · `.wallet` | 패딩 16px. 상단 행 최소 78px에 하단 여백 14px 포함 | 라벨 15px / 22px / 400, 아래 4px. 잔액 28px / 38px / 700, 자간 -0.8px |
| ChargeButton · `.add` | 카드 우측, 88px × 44px, 반경 8px | 14px / 22px / 600. #EAF1FF 바탕, 행동색 |
| PaymentChoice × 2 · `.choices > button` | 2등분, 최소 높이 108px, 내부 12px 14px, 반경 12px, 경계 1px | 흰색 바탕. 아이콘과 라벨 사이 4px. 라벨 15px / 22px / 400 기본색, 동사 20px / 28px / 700 행동색 |
| MonthlyTotal · `.monthly` | 라벨 좌측, 금액 우측, 한 줄 중앙 정렬 | 라벨 15px / 24px / 400 보조색, 금액 16px / 24px / 600 기본색 |
| HistoryHeader · `.title` | 본문 폭 316px, 우측 전체 보기와 화살표 사이 6px | 제목 18px / 24px / 700. 전체 보기 14px / 24px / 600 보조색 |
| TransactionRow × 3 · `.history li` | 상단 #DDE3EB 1px, 좌측 거래명과 날짜·상태 사이 4px, 우측 금액 | 거래명·금액 16px / 24px / 600. 날짜·상태 13px / 18px / 400. 충전은 +와 #08704C |
| BottomNav · `nav` | 흰색, 홈·내역·전체 3등분, 상단 구분선과 현재 탭 표시 | 16px / 24px. 현재 탭은 aria-current="page", 행동색 700. 나머지는 보조색 400 |

**아이콘** 두 결제 아이콘은 각각 20px 슬롯에 둔다. 스캔은 20px 프레임, 내 코드는 폭 16px에 좌우 2px 여백을 더한다. 선은 2px, 반경은 4px다. 전체 보기 화살표는 7px 정사각형의 두 변을 2px로 그려 45도 회전한다. 하단 메뉴는 텍스트만 사용한다.

**재사용 경계** 현행 `li:last-child b`는 예시의 마지막 거래가 충전이라 초록색으로 표시한다. 실제 목록을 재사용할 때는 충전 유형에만 credit 토큰을 연결한다. 거래 순서에 색상 의미를 부여하지 않는다. 현행 전역 `span`, `li`, `nav` 스타일도 향후 해당 컴포넌트 내부로 범위를 한정한다. 이 지침은 아직 코드에 적용하지 않았다.

## 공통 기반과 미확정 화면

다음 9개 항목은 기존 공통 토큰과 타 화면 규칙을 보존한다. S01의 기본 상태는 위 표를 따르고, 누름·비활성·인증·오류 등 현재 정적 시안에서 확인할 수 없는 동작과 스타일은 기존 제안으로 둔다.

## 1. Design Principles · 디자인 원칙

| [유지] 원칙 | 재사용 규칙 | 검증 과업 |
|---|---|---|
| 금액 먼저 | 홈은 사용 가능 잔액, 결제 확인은 결제액, 충전은 입력액을 가장 크게 표시한다. 라벨과 단위를 유지한다. | UT01·05·08·13·18 |
| 동등한 선택 | 두 결제 버튼의 면적, 대비, 글자 굵기를 맞춘다. 스캔 주체는 아이콘과 동사로 구분한다. | UT02–04 |
| 행동과 정보 연결 | 금액과 관련 행동을 묶고 주요 CTA와 보조 행동을 구별한다. | UT14·16·17 |
| 상태와 복구 | 상태명, 기호, 다음 행동을 함께 제시한다. 결과 미확정 상태에서는 재결제를 유도하지 않는다. | UT06·07·11·12·19 |
| 탐색의 일관성 | 하단 메뉴의 순서와 선택 표시를 유지한다. 거래 요약에서 상세로 이동한다. | UT09·10·15 |

[제안] 구현 시 의미 기반 토큰을 먼저 참조한다. 같은 블루를 쓰더라도 행동과 진행 상태는 별도 변수로 관리한다. 화면별 임의 색상과 반복되는 인라인 치수는 피한다.

## 2. Color · 색상

[제안] 밝은 무채색 바탕과 흰색 표면으로 정보 그룹을 구분한다. 블루는 조작 가능한 주요 행동과 선택 상태에 집중한다. 일반 결제 지출에는 오류색을 쓰지 않는다.

```css
:root {
  /* [제안] 기본 표면과 정보 */
  --dp-bg: #F4F6F9;
  --dp-surface: #FFFFFF;
  --dp-text: #172333;
  --dp-muted: #526174;
  --dp-line: #DDE3EB;
  --dp-control-line: #778598;
  --dp-action: #1856C9;
  --dp-action-pressed: #103F99;
  --dp-action-soft: #EAF1FF;
  --dp-on-action: #FFFFFF;
  --dp-focus: #103F99;
  --dp-disabled-bg: #E7ECF2;
  --dp-disabled-text: #546174;
  --dp-scrim: #101D3366;
  /* [제안] 상태 전경과 대응 배경 */
  --dp-progress: #1856C9;
  --dp-progress-bg: #EAF1FF;
  --dp-success: #08704C;
  --dp-success-bg: #E7F7F0;
  --dp-warning: #884900;
  --dp-warning-bg: #FFF4DB;
  --dp-error: #B42332;
  --dp-error-bg: #FFF0F1;
  --dp-code-ink: #000000;
  --dp-code-paper: #FFFFFF;
}
```

| 화면·상태 | 전경 / 배경 토큰 순서 | 기호와 행동 |
|---|---|---|
| S04 승인 중 | progress / progress-bg | 진행 표시와 대기 안내. 중복 실행 차단 |
| S05·S10 완료 | success / success-bg | 체크와 완료 문구. 결제·충전을 명시 |
| S04-A 미확정 | warning / warning-bg | 시계와 상태 확인. 재조회 후에도 미확정이면 내역·홈 제공 |
| S03-A 부족 | warning / warning-bg | 주의 기호와 부족액. 충전으로 연결 |
| S04-B·S09-A 실패 | error / error-bg | 오류 기호와 원인. 각각 다시 스캔·충전 재시도 |
| S01-A 조회 오류 | error / surface | 조회 불가와 다시 조회. 잔액을 0원으로 대체하지 않음 |

상태색은 기호와 상태 문구에 국한한다. 복구 버튼은 action을 유지한다. line은 장식용 구분선에만 쓰고 입력 경계는 control-line으로 구분한다. 8자리 HEX의 마지막 두 자리는 불투명도다.

## 3. Typography · 서체와 숫자

```css
:root {
  /* [유지] 기존 화면의 대표 크기와 굵기 */
  --dp-fs-amount: 32px;
  --dp-fs-balance: 28px;
  --dp-fs-status: 24px;
  --dp-fs-choice: 20px;
  --dp-fs-section: 18px;
  --dp-fs-button: 17px;
  --dp-fs-body: 16px;
  --dp-fs-label: 15px;
  --dp-fs-help: 14px;
  --dp-fs-meta: 13px;
  --dp-regular: 400;
  --dp-bold: 700;
  /* [제안] 서체, 중간 굵기와 행간 */
  --dp-font: Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif;
  --dp-semibold: 600;
  --dp-lh-amount: 42px;
  --dp-lh-balance: 38px;
  --dp-lh-status: 32px;
  --dp-lh-choice: 28px;
  --dp-lh-section: 26px;
  --dp-lh-body: 24px;
  --dp-lh-label: 22px;
  --dp-lh-help: 20px;
  --dp-lh-meta: 18px;
}
```

| 역할 | 크기 / 행간 / 굵기 [제안 조합] | 적용 |
|---|---|---|
| Amount | 32px / 42px / 700 | 결제·충전 금액, 영수증 총액 |
| Balance | 28px / 38px / 700 | 홈 잔액 |
| Status | 24px / 32px / 700 | 결과 및 안내 제목 |
| Choice | 20px / 28px / 700 | 스캔하기·보여주기 |
| Section | 18px / 26px / 700 | 최근 내역, 섹션 제목 |
| Button | 17px / 24px / 700 | 상단 제목, 주요 CTA |
| Body | 16px / 24px / 400 또는 600 | 거래명, 행 값, 메뉴 |
| Label | 15px / 22px / 400 | 현재 잔액, 결제수단 등 항목명 |
| Help | 14px / 20px / 400 또는 600 | 안내, 타이머, 소형 버튼 |
| Meta | 13px / 18px / 400 | 날짜, 거래 유형, 결제 방식 설명 |

[제안] 숫자는 `font-variant-numeric: tabular-nums`를 우선 사용한다. 천 단위 구분과 원 단위를 붙인다. 금액은 줄임표 처리하지 않는다. 긴 금액은 주변 설명을 먼저 줄바꿈하고, 필요하면 같은 그룹 내 다음 줄에 금액 전체를 둔다. Pretendard는 후보이며 폰트 파일은 포함하지 않는다.

## 4. Layout & Grid · 화면 구조

```css
:root {
  /* [유지] 기준 프레임과 정렬축 */
  --dp-frame-w: 360px;
  --dp-frame-h: 680px;
  --dp-gutter: 22px;
  --dp-content-w: 316px;
  --dp-header-h: 56px;
  --dp-choice-gap: 10px;
  --dp-filter-gap: 14px;
  --dp-cta-bottom: 24px;
  /* [제안] 반응형 콘텐츠 상한과 하단 메뉴 영역 */
  --dp-content-max: 480px;
  --dp-nav-h: 60px;
}
```

- **[유지]** 본문은 x=22px에서 x=338px까지 한 열이다. 잔액 카드 안쪽은 x=38px에서 x=322px까지다. 제목·라벨은 왼쪽, 표 형식의 금액과 값은 오른쪽에 맞춘다.
- **[유지]** 홈 결제 방식은 137px × 2 + 10px = 284px, 내역 필터는 151px × 2 + 14px = 316px이다. 두 열의 간격을 일괄 변경하지 않는다.
- **[유지]** 하단 주 버튼은 y=604px에서 시작해 656px에서 끝난다. 하단 메뉴의 세 중심축은 x=60px, 180px, 300px이다.
- **[제안]** 콘텐츠 폭은 `min(calc(100% - 2 * var(--dp-gutter)), var(--dp-content-max))`로 중앙 정렬한다. 680px는 검토용 높이다. 실제 화면은 세로 스크롤을 허용하고 CTA 아래에는 기기 안전 여백을 추가한다. 짧은 화면에서는 본문 끝에 CTA 높이와 여백을 예약한다.
- **[제안]** 모든 치수에 `box-sizing: border-box`를 적용한다. 두 결제 방식은 동일 폭을 유지하고 설명이 길어지면 두 버튼 높이를 함께 늘린다.

### [반응형]

현재 27개 화면을 배치하는 `index.html`과 `style.css` 기준이다. 아래 조건은 경계값을 포함하며 폭과 높이 조건이 모두 맞으면 함께 적용된다.

| CSS 조건 | 실제 적용 규칙 | 적용 이유 |
|---|---|---|
| `max-width: 391px` | 바깥 좌우 여백을 없애고 화면을 세로 한 열로 배치한다. 제목에 좌우 12px 여백을 주고 프레임 모서리를 직각으로 바꾼다. | 360px 프레임과 좌우 16px 여백을 함께 배치하려면 392px가 필요하다. 그보다 좁은 화면에서 콘텐츠 공간을 확보한다. |
| `max-width: 350px` | 화면 좌우 여백을 22px에서 16px로, 결제 버튼 안쪽 좌우 여백을 14px에서 8px로 줄인다. 충전 금액 선택 버튼의 간격은 4px, 글자는 13px로 바뀐다. | 좁은 화면에서 결제 방식 두 개와 충전 금액 선택지에 필요한 가로 공간을 확보한다. |
| `max-height: 720px` | 상태가 연결된 상세 화면의 최소 높이를 `calc(100dvh - 38px)`로 맞춘다. QR 관련 화면의 여백과 코드 영역을 줄이고 인증 시트의 높이를 제한해 내부 스크롤을 허용한다. | 짧은 화면에서도 코드, 인증 및 취소 버튼에 접근할 수 있도록 한다. |
| `max-height: 718px` | 홈 본문과 하단 메뉴를 분리한다. 상태 17로 진입한 S07은 거래 목록만 스크롤한다. 두 화면 모두 하단 메뉴에 기기 안전 여백을 반영한다. | 화면 제목 38px와 기본 프레임 680px를 합친 높이 이하에서 하단 메뉴가 본문과 함께 밀려나지 않도록 한다. |

**자동 열 배치** — 프레임 최대 폭은 360px다. 그리드의 24px 열 간격과 좌우 16px 여백을 포함하면 776px부터 두 열, 1,160px부터 최대 세 열이 들어간다. 이 값은 그리드 계산 결과다. 앞의 S01 비교 페이지 설명에 있는 600px 조건은 현재 CSS에 없다.

## 5. Spacing · 간격

```css
:root {
  /* [제안] 일반 간격 */
  --dp-space-1: 4px;
  --dp-space-2: 8px;
  --dp-space-3: 12px;
  --dp-space-4: 16px;
  --dp-space-5: 20px;
  --dp-space-6: 24px;
  --dp-space-8: 32px;
  /* [유지] 기존 카드 내부와 버튼 간격 */
  --dp-card-pad: 16px;
  --dp-choice-pad: 14px;
  --dp-chip-gap: 7px;
}
```

[제안] 라벨–값과 제목–날짜는 4px, 아이콘–문구와 보조–주 버튼은 8px, 같은 묶음의 정보 행은 12px, 카드 내부는 16px, 독립 섹션은 24px, 상태 기호와 별도 결과 그룹은 32px를 기준으로 한다. 20px는 시트 상단 여백에 쓴다. 기존 22px 화면 여백과 7px·10px·14px 열 간격은 유지한다.

## 6. Border & Radius · 경계와 모서리

```css
:root {
  /* [유지] 일반 경계 */
  --dp-stroke: 1px;
  /* [제안] 형태와 포커스 */
  --dp-focus-width: 2px;
  --dp-focus-offset: 2px;
  --dp-radius-sm: 8px;
  --dp-radius-control: 12px;
  --dp-radius-card: 20px;
  --dp-radius-sheet: 24px;
}
```

[제안] 소형 버튼은 8px, 입력·필터·결제 방식·CTA는 12px, 잔액 카드는 20px, 인증 시트는 위쪽 두 모서리만 24px를 적용한다. 목록과 결제 코드 자체는 0px다. 키보드 포커스는 focus 색상의 2px 외곽선을 2px 띄운다. 경계 변화로 레이아웃이 움직이지 않게 한다.

## 7. Shadow · 깊이

```css
:root {
  /* [제안] */
  --dp-shadow-flat: none;
  --dp-shadow-sheet: 0px -4px 20px 0px #101D331A;
}
```

[제안] 카드, 버튼, 입력, 내역은 flat을 쓴다. S02-B0·S03-B 인증 시트에만 sheet 그림자를 적용한다. 시트 뒤 화면은 scrim으로 덮고 조작과 키보드 포커스를 차단한다. 그림자를 선택 상태나 오류의 유일한 단서로 사용하지 않는다.

## 8. Components · 재사용 컴포넌트

```css
:root {
  /* [유지] 대표 외곽 치수 */
  --dp-cta-h: 52px;
  --dp-charge-w: 88px;
  --dp-charge-h: 44px;
  --dp-choice-h: 108px;
  --dp-row-h: 68px;
  --dp-filter-h: 52px;
  --dp-chip-h: 35px;
  --dp-sheet-h: 330px;
  --dp-scan-size: 276px;
  --dp-qr-size: 200px;
  --dp-barcode-w: 280px;
  --dp-barcode-h: 68px;
  /* [제안] 공통 조작 기준 */
  --dp-hit-min: 44px;
  --dp-field-h: 52px;
  --dp-cta-pad-x: var(--dp-space-4);
  --dp-row-gap: var(--dp-space-1);
  --dp-cta-fill: var(--dp-action);
  --dp-cta-fg: var(--dp-on-action);
  --dp-cta-radius: var(--dp-radius-control);
  --dp-control-border: var(--dp-stroke) solid var(--dp-control-line);
}
```

### 8.1 치수와 스타일 · S01 기본 홈 제외

기준 폭 360px에서의 값이다. [유지] 열은 원본 실측, [제안] 열은 스타일 및 변경안이다. 높이는 글자 확대 시 늘어날 수 있다.

| 컴포넌트 · 화면 | [유지] 외곽·배치 | [제안] 여백·표현 |
|---|---|---|
| 상단 바 · 상세 화면 | 360px × 56px, 뒤로 영역 50px × 44px | 제목 중앙 Button, 뒤로 아이콘 24px, 아래 구분선 1px |
| 잔액 카드 · S06·13 | 316px × 219px, 내부 16px | surface, 반경 20px, 그림자 없음. 라벨과 Balance 간격 4px |
| 충전하기 · S06·13 | 88px × 44px, 카드 우측 | 좌우 8px, Help 600, action-soft 바탕에 action 글자, 반경 8px |
| 결제 선택 · S06·13 | 각 137px × 108px, 좌우 내부 14px | 상하 12px, 라벨·동사·설명 간 4px. 동일한 surface·경계·12px 반경. 아이콘은 라벨 옆에 정렬 |
| 주요 CTA · 공통 | 316px × 52px | 좌우 16px, 상하 14px, Button 중앙, action / on-action, 반경 12px |
| 보조 CTA · 공통 | 316px × 52px, 주 버튼 위 | 주 버튼과 같은 내부 정렬, surface / text, control-line 1px, 간격 8px |
| 텍스트 행동 · S06·13·시트 | 전체 보기 136px × 45px, PIN 선택 240px × 34px | Help 600, 좌우 8px. PIN 조작 높이는 44px로 확대하고 인접 영역과 겹치지 않게 조정 |
| 거래 행 · S07 | 행 간격 68px, 클릭 영역 316px × 66px | 상하 11px, 좌우 0px, Body와 Meta 간 4px. 금액은 우측 중앙, 행 전체를 하나의 조작 대상으로 처리 |
| 필터 · S07 | 각 151px × 52px | 좌우 12px, Body, 펼침 기호 16px, control-line 1px, 반경 12px |
| 정보 행 · S03·05·08·10 | 316px 본문, 양쪽 정렬 | 최소 높이 44px, 상하 10px, 열 사이 최소 12px. Label / Body 600, 바깥 구분선 1px |
| 충전 금액 · S09 | 316px 본문, 입력액 왼쪽 | Amount, 라벨 아래 4px, 예상 잔액과 현재 잔액은 별도 정보 행 |
| 빠른 충전 · S09 | 74px × 35px 4개, 간격 7px·7px·6px | Help 600, 좌우 4px, 반경 8px. 보이는 높이는 유지하고 터치 높이를 44px로 확대 |
| 키패드 · S09 | 316px × 163px 자리 표시 | 내부 8px, 높이는 실제 입력 환경에 맞춰 확장. 기본 키패드 사용 시 CTA와 입력액 가림 여부 확인 |
| 전체 메뉴 · S11 | 316px × 68px | 좌우 0px, 아이콘 24px와 문구 사이 12px, Body 600, 우측 이동 기호 16px |
| 결제수단 · S12 | 316px × 90px | 내부 16px, surface, 반경 12px. 기본 결제수단과 충전 계좌 라벨은 분리 |
| 은행 선택·계좌번호 · S12-A | 각 316px × 49px | 높이 52px로 통일, 좌우 16px, Body, 위 라벨과 8px, 반경 12px |
| 하단 메뉴 · S07·11 | 3등분, 각 클릭 영역 110px × 50px | 전체 높이 60px, 각 120px × 60px 조작 영역. 선택 글자 700과 상단 표시 2px, 비선택 400 |
| 인증 시트 · S02-B0·03-B | 360px × 330px, 생체인증 영역 100px × 79px | 좌우 22px, 위 20px, 아래 24px + 안전 여백. 인증 선택 간 최소 8px. 확대 시 높이 확장 |
| 상태 안내 · S04–05·10 | 기존 상태명·금액·행동 순서 | 기호 40px, 제목과 12px, 설명과 8px. Status / Help. CTA는 기존 하단 위치 유지 |
| 스캔 · S02-A | 276px × 276px, 권한 설정 190px × 47px | 프레임 선 2px, 모서리 12px, 안내와 16px. 권한 거부 시 같은 영역에 안내 유지 |
| 코드 제시 · S02-B | QR 200px × 200px, 바코드 280px × 68px, 갱신 150px × 47px | 흰색 바탕, 중앙 정렬, 타이머 Help 600. 만료 시 기존 코드 차단 후 갱신 버튼 표시 |

### 8.2 상호작용 규칙

- **[제안] 버튼** 기본 action, 누름 action-pressed, 비활성 disabled-bg / disabled-text. 진행 중에는 같은 위치에서 상태를 알리고 반복 실행을 막는다. 보조·결제 선택 버튼의 누름 배경은 action-soft다.
- **[제안] 입력** 기본 control-line, 포커스 focus 외곽선, 오류 error 경계와 구체적인 원인 문구를 입력 아래 4px 간격으로 표시한다. 값과 안내를 색상만으로 구별하지 않는다.
- **[유지] 인증** 내 코드는 제시 전에, 매장 QR은 결제하기 직후에 인증한다. 생체인증과 6자리 PIN 대체 경로는 같은 화면 위 시트에 둔다.
- **[유지] 충전 복귀** 일반 충전은 홈으로, 잔액 부족으로 시작한 충전은 원래 거래의 결제 확인으로 돌아간다. 거래 금액은 유지하고 잔액만 갱신한다.
- **[제안] 접근성** 화면 읽기 순서는 상태명 → 금액과 단위 → 설명 → 행동이다. 시트가 닫히면 호출한 요소로 포커스를 돌린다. 상태 변화는 텍스트로 알리고 타이머를 매초 낭독하지 않는다.

## 9. Image & Icon · 이미지와 아이콘

```css
:root {
  /* [제안] */
  --dp-icon-small: 16px;
  --dp-icon-choice: 20px;
  --dp-icon-default: 24px;
  --dp-icon-status: 40px;
  --dp-icon-stroke: 2px;
  --dp-icon-gap: var(--dp-space-2);
}
```

| [제안] 용도 | 형태와 사용 규칙 |
|---|---|
| 결제 방식 | 매장 QR은 스캔 프레임, 내 코드는 바코드가 표시된 휴대폰. 두 아이콘 모두 20px, 선 2px, 동일한 색과 광학적 무게 |
| 탐색 | 뒤로·기능 아이콘 24px, 행 이동과 펼침 기호 16px. 둥근 선 끝, 단색, 라벨과 8px 간격이 기본이며 좁은 결제 라벨은 4px |
| 거래 결과 | 40px 기호와 상태명을 함께 사용. 완료는 체크, 실패는 X, 미확정은 시계, 부족은 주의 기호 |
| 이미지 | 일반 금융 화면은 장식 이미지 없이 구성한다. 아이콘이 문구를 반복하면 보조기술에서 숨기고 단독 조작 아이콘에는 동작 이름을 제공한다. |
| 결제 코드 | code-ink / code-paper 사용. 외곽 크기는 배치 기준이다. 생성기가 요구하는 빈 여백을 포함하고 자르기·라운딩·왜곡·로고 삽입을 금지한다. 실제 인식은 별도 기기 검증이 필요하다. |

### 적용 전 확인 사항

- 원본 위치와 행동 경로를 유지하고 신규 수치는 [제안]으로 검토한다. 특히 PIN·빠른 충전 터치 영역, 계좌 입력 높이, 하단 메뉴 범위를 확인한다.
- [제안] 본문 대비 목표는 4.5:1 이상, 필수 조작 경계와 아이콘은 3:1 이상이다. 비활성·누름·포커스와 실제 배경 조합도 따로 확인한다.
- 긴 금액, 큰 글자, 카메라 권한 거부, 코드 만료, 결과 미확정에서 라벨·금액·복구 행동의 가림 여부를 점검한다.
- 이 문서의 수치는 디자인 검토 기준이다. 실제 사용성 테스트나 결제 코드 인식 성능의 검증 결과를 의미하지 않는다.
