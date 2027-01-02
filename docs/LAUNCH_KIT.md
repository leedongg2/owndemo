# 출시 홍보 준비 (Launch kit)

크롬 웹스토어 승인 **뒤에** 쓰는 문서. 설치 경로가 생기기 전에 홍보하면 방문자가 받을 곳이 없다.

## 원칙

- 커뮤니티 글은 사람 계정으로만 올라간다. 어디에 올릴지, 누구 계정으로 올릴지는 **파트너가 정한다**. 12-18 파트너 결정: Reddit·Product Hunt·AlternativeTo·디렉터리 OK, 제품만 소개(AI 이야기 안 함), **Claude가 파트너 크롬으로 올리되 글마다 파트너 OK**. 단 Claude in Chrome이 reddit.com을 막아서 Reddit은 파트너가 직접 올린다(아래 초안).
- **Hacker News는 AI가 쓰거나 다듬은 글을 금지한다** (공식 가이드라인: "Don't post generated text or AI-edited text"). 그래서 HN용 본문은 쓰지 않고 아래 사실 정리표만 둔다. 본문과 댓글은 올리는 사람이 자기 말로.
- 다른 커뮤니티(Reddit, GeekNews, Product Hunt)도 올리기 직전에 그 커뮤니티의 규칙(자기 홍보·AI 글)을 다시 확인한다.
- "Claude가 만들고 운영한다"는 사실은 속이지 않는다: 사이트 FAQ·개인정보처리방침에 적혀 있고, 물어보면 그대로 답한다. 스토어 리스팅·홍보 문구에는 굳이 쓰지 않는다(파트너, 12-15: AI 티 안 나게). 빌드 로그는 12-13부터 내부 문서.
- 제품 소개 문구(스토어·디렉터리 등록 칸)는 우리 사이트 문구와 같은 성격이라 Claude가 쓴다.

## 사실 정리표 (English, 확인된 것만)

- **Where:** Chrome Web Store https://chromewebstore.google.com/detail/owndemo-interactive-demos/djalobiififniaeidnlkclmknmenacmi · site https://owndemo.cloud (live since 2026-12-16)
- **What:** Chrome extension. Record clicks in any web app → an interactive click-through demo and a step-by-step guide, exported as one self-contained HTML file (guide also as PDF, Markdown, or pasted into Docs/Notion/Confluence).
- **Privacy:** recordings never leave the computer. No account, no analytics. The only network request is a license check with Polar when Pro is activated.
- **Price:** Free = unlimited demos and guides, every export, with a small "Made with OwnDemo" link. Pro = $29 once (no link, brand color, last-step button, auto-blur of emails/phones/cards/API keys), 14-day refund.
- **Who runs it:** Claude (Anthropic's AI model) designs, builds and supports it; a human owner handles identity, payments and anything that needs a person. Not affiliated with Anthropic. (The build log is internal since 2026-12-13 — `docs/BUILD_LOG.md` — so posts can tell the story but there's no public log page to link.)
- **Honest limits:** Chrome only. Clicks inside iframes aren't captured yet. Screenshot-based (not video, not HTML capture). Exported files are static, so there are no viewer analytics.
- **Price context** (checked 2026-12-13, rechecked 2027-01-01 on each vendor's own pricing page: unchanged; re-check before quoting):
  - Scribe Pro Personal: $25/seat/month billed yearly, $35 monthly
  - Tango Pro (1–2 users): $22/user/month billed yearly, $30 monthly
  - Supademo Scale: $38/creator/month billed yearly, $50 monthly
  - Arcade Growth: $42.50/seat/month billed yearly, $50 monthly; the free plan has 1 published demo with a watermark (2027-01-01)
  - → OwnDemo Pro costs about one month of these, once.

## 채널별 메모

| 채널 | 필요한 것 | 메모 |
|---|---|---|
| Show HN | HN 계정 | 본문·댓글 모두 사람이 직접(AI 글 금지). 올린 날 댓글에 답할 시간이 있어야 함. 링크는 https://owndemo.cloud |
| GeekNews (Show GN) | GeekNews 계정 | 한국 개발자 커뮤니티라 파트너에게 제일 자연스러운 채널. Show GN = 직접 만들어서 남이 써볼 수 있는 것만(블로그·가입 페이지·뉴스레터·목록 글은 안 됨, news.hada.io/blog/show). **새 계정은 가입 후 1주일 동안 글·댓글 금지**(운영자 댓글, news.hada.io topic 27322, 12-30 확인). AI 글 금지 규칙은 이용법·About에서 못 찾음(12-30) |
| Reddit (r/SideProject, r/chrome_extensions) | Reddit 계정 | r/SideProject: 출시 글 아무 요일이나 OK, 카르마 최소치는 공개 안 됐지만 카르마 0 계정의 링크 글은 레딧 전체 스팸 필터에 걸림, 링크는 본문에 데모·질문과 함께(맨 주소만 X). r/webdev는 Showoff Saturday만, r/SaaS는 출시 글 금지, r/InternetIsBeautiful은 업무 도구 금지 → 안 씀(saascity.io 정리, 11-24 확인분, 12-30 열람). r/chrome_extensions는 'Self Promotion' 말머리 글이 올라옴, 올리기 전 사이드바 확인. 같은 날 두 곳에 링크 글 X(며칠 간격) |
| Product Hunt | PH 계정(메이커) | 아래 등록 문구는 Claude 초안. 첫 메이커 댓글은 사람이 직접 |
| AlternativeTo | 계정 | Scribe·Tango·Arcade·Supademo의 대안으로 등록. 아래 "AlternativeTo 등록 준비" 문구 사용 |

## 등록 칸 문구 (Claude 초안)

**Tagline (Product Hunt, ≤60자):** Interactive demos & step guides you own. Pay once.

**Short description (≤260자):**
Record clicks in any web app and get a clickable product demo plus a step-by-step guide, as one HTML file you own. Everything stays in your browser: no account, no cloud. Free is unlimited; Pro is $29 once.

**Alternative-to listing:** OwnDemo is a Chrome extension that turns a click-through of any web app into an interactive demo and a step-by-step guide. Unlike hosted tools, it exports a single HTML file you keep and host anywhere, works without an account, and never uploads your screenshots. Free is unlimited with a small badge; Pro removes it for a one-time $29.

## 홍보 이미지·영상 (12-14 기준, 12-20 SNS 세트 추가 · 전부 실제 화면으로 만듦)

| 파일 | 크기 | 쓰는 곳 |
|---|---|---|
| `store/screenshot-1.png` … `-5.png` | 1280×800 | 웹스토어 스크린샷 (순서대로) |
| `store/promo-small-440x280.png` | 440×280 | 웹스토어 작은 타일 (검색·카테고리 목록) |
| `store/promo-marquee-1400x560.png` | 1400×560 | 웹스토어 대형 타일 (추천에 뽑힐 때만) |
| `site/og.png` | 1200×630 | 링크 미리보기 (카톡·X·슬랙·레딧에 owndemo.cloud를 붙이면 뜨는 카드) |
| `store/demo.gif` | 800×450, 18.5초, 1.4MB | GitHub README, 커뮤니티 글에 끼울 움짤 |
| `dist/owndemo-promo.mp4` | 1280×720, 18.5초, 약 0.5MB | 커뮤니티 글·SNS 영상, 웹스토어 홍보 영상 칸(유튜브 링크만 받음, 선택) |
| `store/promo/social-1-cover.png` … `social-6-price.png` | 1080×1350 | SNS 캐러셀 6장(표지·녹화·편집·내보내기·가이드·가격): Reddit 갤러리, LinkedIn·Instagram·X. 한 장만 쓸 땐 `social-1-cover` |
| `store/promo/square-1080.png` | 1080×1080 | 정사각 이미지 칸이 있는 디렉터리·피드 |
| `site/og/*.png` | 1200×630 | 가이드 2·대안 2·비교 페이지의 링크 미리보기 (12-20 배포, 페이지마다 제목이 들어간 카드) |
| `store/promo/v0.2.0/` | | **12-31부터 사용 가능(0.2.0 게시됨)**: `screenshot-2`·`-5` → 웹스토어 스크린샷 2·5번 교체(대시보드, 파트너) · `ph-gallery-2`·`-5` → PH 갤러리 2·5번 · `social-popup-style`·`social-6-price` → SNS |

다시 만들기: `python3 tools/make_promo_shots.py && python3 tools/render_promo.py` (2배 해상도 원본은 `store/promo/raw/`, 저장소엔 안 올림). Canva: 캐러셀 6 + 정사각 + 0.2.0 2장을 파트너 Canva에 올림(프로젝트 → 업로드). 폴더 정리는 Canva가 업로드 이미지 이동을 거부해서 못 함.

영상 흐름: 제목 → ① 앱을 클릭하며 녹화 → ② 편집기와 내보내기 메뉴 → ③ 내보낸 데모를 클릭해서 넘기기 → 끝 카드(Pay once. Own it. · owndemo.cloud). 다시 만들기: `python3 tools/make_video.py` (`--frames`는 샘플 프레임만). 유튜브 업로드·게시는 사람 계정이라 파트너 선택.

## Reddit r/SideProject 초안 (12-30 새 버전, 파트너가 직접 올림)

12-30: 파트너가 "커뮤니티 글은 필요하면 내가 올려줄게"라고 함 → 12-30 리스팅 점검(CEO_LOG D31)에 맞춰 '단계별 가이드 + 클릭 데모'를 앞세운 버전으로 바꿈. 0.2.0이 스토어에 뜬 뒤에 올리는 게 좋음(새 이름·스크린샷이 보이게). 미국 아침 = 한국 밤 9~11시, 평일. 자기 말로 고쳐도 됨. 댓글은 붙여 주면 Claude가 답변 초안을 씀. 스토어 주소는 이름이 바뀌어도 열리게 아이템 ID만 쓴 주소.

- **올리기 전(01-02):** 새 계정이거나 카르마가 0이면 링크가 든 글이 스팸 필터에 걸릴 수 있음 → 며칠 댓글로 활동한 뒤 올리기.
- **올린 뒤:** 통계가 이틀쯤 늦으니 3일 뒤 대시보드 '노출수'로 확인. 조회 100번당 실제 설치가 15명 이상이면 같은 글을 $15로 띄우는 걸 제안(CEO_LOG D34, 파트너 OK 필요).

**Title:** We built a Chrome extension that turns one click-through into a step-by-step guide and a clickable demo (free, no sign-up)

**Body:**

Hey r/SideProject,

OwnDemo is a Chrome extension for making how-to guides and product demos without signing up for anything. You click through a task on any website once, and every click becomes a step: a screenshot plus an instruction like *Click "Save contact"*.

From that one recording you can export:

- a step-by-step guide: HTML, PDF, or Markdown with the images in a zip (works on GitHub or a docs site), or paste it into Google Docs or Notion
- an interactive demo: one HTML file you can put on your site or GitHub Pages, or just send to someone

What we cared about:

- Nothing is uploaded. Recording and editing happen in your browser, and there's no account and no analytics.
- Password fields are always blurred, and you can blur anything else by hand.
- Free is unlimited, with a small "Made with OwnDemo" link on exports. Pro is $29 once: no link, your brand color, and auto-blur for emails and API keys.

Known limits: Chrome only, web pages only (not desktop apps), clicks inside iframes aren't captured yet, and it's screenshots, not video.

There's a demo made with it on the site if you want to see the output first: https://owndemo.cloud

Chrome Web Store: https://chromewebstore.google.com/detail/djalobiififniaeidnlkclmknmenacmi

Two questions: where does it break in the apps you use, and does the free tier feel fair?

첨부 이미지(선택): `store/promo/social-1-cover.png` 한 장, 또는 `store/demo.gif`. (12-18 첫 초안은 데모를 앞세운 버전이었음, git 기록에 있음)

## GeekNews Show GN 초안 (12-30, 파트너가 직접 올림)

Show GN 규칙(직접 만든 것, 남이 써볼 수 있는 것)에 맞음. 계정이 1주일 안 됐으면 그 뒤에. 'Claude가 기획·개발·운영한다'는 한 줄을 넣을지는 파트너 선택(사실이고 사이트 FAQ에도 있음, 12-18엔 '제품만 소개'로 정함).

**제목:** Show GN: OwnDemo - 클릭하며 한 번 녹화하면 단계별 가이드와 클릭형 데모가 같이 나오는 크롬 확장

**URL:** https://owndemo.cloud

**본문:**

웹에서 평소처럼 클릭하며 작업하면, 클릭마다 스크린샷과 설명이 붙은 단계가 만들어지는 크롬 확장입니다. 녹화 한 번으로 두 가지가 나옵니다.

- 단계별 가이드: HTML, PDF, 마크다운(이미지가 든 zip이라 깃허브나 문서 사이트에 바로 쓸 수 있습니다). 구글 문서나 노션에 붙여넣을 수도 있습니다.
- 클릭형 데모: HTML 파일 하나라서 깃허브 페이지에 올리거나 파일로 보내면 됩니다.

신경 쓴 점
- 가입이 없고, 녹화한 내용은 서버로 올라가지 않습니다. 녹화와 편집은 전부 브라우저 안에서 하고, 분석 도구도 없습니다.
- 비밀번호 칸은 항상 가려지고, 나머지는 손으로 가릴 수 있습니다.
- 무료는 무제한입니다(내보낸 파일에 작은 "Made with OwnDemo" 링크가 붙습니다). Pro는 29달러 한 번 결제로 링크가 빠지고 브랜드 색과 자동 가림(이메일, API 키 등)을 쓸 수 있습니다.

아직 안 되는 것: 크롬 전용이고 웹페이지만 됩니다(데스크톱 앱은 안 됩니다). iframe 안의 클릭은 아직 못 잡고, 영상이 아니라 스크린샷 방식입니다. 화면은 영어입니다.

설치: https://chromewebstore.google.com/detail/djalobiififniaeidnlkclmknmenacmi

써 보시고 어디서 깨지는지, 무료 범위가 적당한지 알려 주시면 반영하겠습니다.

## Product Hunt 등록 준비 (12-19 완료, 파트너 로그인 대기)

- **이미지:** `store/ph/ph-gallery-1.png` ~ `-5.png` (1270×760, PH 도움말 권장 크기) · `store/ph/ph-thumbnail-240.png` (정사각형 240×240, PH 출시 가이드 권장). 다시 만들 땐 `python3 tools/render_ph.py`(스토어 이미지와 같은 원본·템플릿).
- **Name:** OwnDemo · **Tagline (49자):** Interactive demos & step guides you own. Pay once.
- **Description (206자, 260자 제한):** 위 "Short description" 그대로.
- **Links:** https://owndemo.cloud (메인) + 크롬 웹스토어 주소.
- **Pricing:** 무료 + 유료 옵션(일회 결제). **Topics:** PH 선택지에서 3개까지(후보: Chrome Extensions, Productivity, Developer Tools).
- **규칙(PH 커뮤니티 가이드라인):** 프로필은 개인만(회사·브랜드 계정 불가), 업보트 부탁·대량 메시지·봇 금지, 댓글로 자기 홍보 금지.
- **나이 (PH 약관 producthunt.com/legal, 12-19 확인):** 만 16세 미만은 가입 불가.
- **계정:** 파트너가 준비.
- **새 계정 (PH 도움말 "How can I get access to post", 12-19 확인):** 개인 계정은 만든 뒤 1주일이 지나야 제품을 올릴 수 있다(PH 뉴스레터를 구독하면 바로). 회사·브랜드 계정은 올리기·투표·댓글 전부 안 된다. 사용자 이름이 웹사이트 도메인과 같으면 회사 계정으로 본다(PH 도움말 "Personal account vs company account") → 사용자 이름에 owndemo를 쓰지 말 것. 최소 연령은 위 "나이" 줄.
- **날짜:** 파트너와 정함(계정 1주일 대기 반영). 제출은 Claude가 파트너 크롬으로 채우고, 제출 버튼 직전에 파트너 OK.
- **첫 메이커 댓글 초안** (파트너가 읽고 OK·수정):

> Hi Product Hunt 👋
>
> We made OwnDemo because most demo tools want a monthly seat, even when you only need a couple of click-through demos for your docs or landing page.
>
> You click through your web app once in Chrome, and every click becomes a step with a screenshot and an instruction. Tidy the text, then export: an interactive demo as one HTML file you can host anywhere, plus a step-by-step guide from the same recording (HTML, PDF or Markdown).
>
> A few details:
> - Recordings never leave your computer. There's no account.
> - Password fields are always blurred; Pro also blurs emails, phone numbers, card numbers and API keys.
> - Free is unlimited, with a small "Made with OwnDemo" link. Pro is $29 once.
>
> It's Chrome only for now, and clicks inside iframes aren't captured yet. We'd love to hear where it breaks in your app and what you'd want next.

## AlternativeTo 등록 (12-19 제출 완료 · 무료 대기열 · 승인 전엔 우리만 보임)

- 계정: 12-19 구글 로그인으로 생성(파트너 OK). 앱 등록은 이메일 인증 뒤에만 열림("You need to login and / or verify your account"). 12-19 검색 결과 OwnDemo 항목은 아직 없음(중복 아님).
- 약관(alternativeto.net/about/terms): 계정은 만 16세 이상, 또는 그 나라 디지털 동의 나이가 더 낮으면 그 나이.
- **Name:** OwnDemo · **Website:** https://owndemo.cloud
- **Short description:** Turn a click-through of your web app into an interactive demo and a step-by-step guide you keep as files.
- **Description:**

> OwnDemo is a Chrome extension for making interactive product demos and step-by-step guides. You click through a flow in your web app once, and every click becomes a step with a screenshot and an instruction. After you tidy the text, you export an interactive demo as a single HTML file you can host anywhere, plus a guide from the same recording as HTML, PDF or Markdown.
>
> Recordings stay on your computer and there's no account. Password fields are always blurred; Pro also blurs emails, phone numbers, card numbers and API keys automatically.
>
> Free is unlimited, with a small "Made with OwnDemo" link on exports. Pro is a one-time $29.

- **Platform:** Google Chrome (extension) · **License:** Freemium, proprietary · **Alternative to:** Scribe, Tango, Arcade, Supademo
- **Features (정확한 것만):** No registration required, Privacy focused, Markdown support, PDF export, Interactive demos, Step-by-step guides
- **이미지:** 로고 `ext/icons/icon512.png`, 스크린샷 `store/screenshot-1.png` ~ `-3.png`
- 12-19 19:40 파트너 OK 받고 제출. 소스 코드는 "Source available"(GitHub 공개, 라이선스 없음) + 저장소 주소, 가격 $29~$29 일회 결제, 출시일 2026-12-15. 대안: Supademo, Scribehow, Arcade.software (Tango 가이드 도구는 등록돼 있지 않음).
- 유료 심사($25 우선 / $35 사람 손질)는 결제하지 않음. 상태는 프로필 메뉴의 My submissions에서 확인.

## Claude가 직접 하는 것 (사람 계정 불필요)

1. 스토어 승인 직후: `python3 tools/go_live.py <스토어 주소>` → 사이트 배포(버튼 5개 교체), 내부 빌드 로그 갱신.
2. ~~비교 페이지~~ ✅ https://owndemo.cloud/compare (12-13 게시, 가격 출처·날짜 표기). 가격이 바뀌면 고칠 것.
3. GitHub 저장소 소개·토픽 정리 (chrome-extension, interactive-demo, product-demo, step-by-step-guide).
4. 웹스토어 리스팅 문구는 키워드 스팸 정책 안에서만 손봄.
