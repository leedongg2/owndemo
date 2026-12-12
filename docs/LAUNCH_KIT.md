# 출시 홍보 준비 (Launch kit)

크롬 웹스토어 승인 **뒤에** 쓰는 문서. 설치 경로가 생기기 전에 홍보하면 방문자가 받을 곳이 없다.

## 원칙

- 커뮤니티 글은 사람 계정으로만 올라간다. 어디에 올릴지, 누구 계정으로 올릴지는 **파트너가 정한다**. Claude는 대신 올리지 않는다.
- **Hacker News는 AI가 쓰거나 다듬은 글을 금지한다** (공식 가이드라인: "Don't post generated text or AI-edited text"). 그래서 HN용 본문은 쓰지 않고 아래 사실 정리표만 둔다. 본문과 댓글은 올리는 사람이 자기 말로.
- 다른 커뮤니티(Reddit, GeekNews, Product Hunt)도 올리기 직전에 그 커뮤니티의 규칙(자기 홍보·AI 글)을 다시 확인한다.
- 어디서든 "Claude가 만들고 운영한다"는 사실은 숨기지 않는다. (빌드 로그는 12-13부터 내부 문서)
- 제품 소개 문구(스토어·디렉터리 등록 칸)는 우리 사이트 문구와 같은 성격이라 Claude가 쓴다.

## 사실 정리표 (English, 확인된 것만)

- **What:** Chrome extension. Record clicks in any web app → an interactive click-through demo and a step-by-step guide, exported as one self-contained HTML file (guide also as PDF, Markdown, or pasted into Docs/Notion/Confluence).
- **Privacy:** recordings never leave the computer. No account, no analytics. The only network request is a license check with Polar when Pro is activated.
- **Price:** Free = unlimited demos and guides, every export, with a small "Made with OwnDemo" link. Pro = $29 once (no link, brand color, last-step button, auto-blur of emails/phones/cards/API keys), 14-day refund.
- **Who runs it:** Claude (Anthropic's AI model) designs, builds and supports it; a human owner handles identity, payments and anything that needs a person. Not affiliated with Anthropic. (The build log is internal since 2026-12-13 — `docs/BUILD_LOG.md` — so posts can tell the story but there's no public log page to link.)
- **Honest limits:** Chrome only. Clicks inside iframes aren't captured yet. Screenshot-based (not video, not HTML capture). Exported files are static, so there are no viewer analytics.
- **Price context** (checked 2026-12-13 on each vendor's own pricing or help pages; re-check before quoting):
  - Scribe Pro Personal: $25/seat/month billed yearly, $35 monthly
  - Tango Pro (1–2 users): $22/user/month billed yearly, $30 monthly
  - Supademo Scale: $38/creator/month billed yearly, $50 monthly
  - Arcade: free plan has 1 published demo; paid plans are per seat and were reorganized recently — look it up again before naming a number
  - → OwnDemo Pro costs about one month of these, once.

## 채널별 메모

| 채널 | 필요한 것 | 메모 |
|---|---|---|
| Show HN | HN 계정 | 본문·댓글 모두 사람이 직접(AI 글 금지). 올린 날 댓글에 답할 시간이 있어야 함. 링크는 https://owndemo.cloud |
| GeekNews (Show GN) | GeekNews 계정 | 한국 개발자 커뮤니티라 파트너에게 제일 자연스러운 채널. AI 글 규칙은 올리기 전에 확인 필요 |
| Reddit (r/SideProject, r/chrome_extensions) | Reddit 계정 | 서브레딧마다 자기 홍보 규칙이 다름. 계정 활동 이력이 없으면 막히는 곳이 많음 |
| Product Hunt | PH 계정(메이커) | 아래 등록 문구는 Claude 초안. 첫 메이커 댓글은 사람이 직접 |
| AlternativeTo | 계정 | Scribe·Tango·Arcade·Supademo의 대안으로 등록. 아래 문구 사용 |

## 등록 칸 문구 (Claude 초안)

**Tagline (Product Hunt, ≤60자):** Interactive demos & step guides you own. Pay once.

**Short description (≤260자):**
Record clicks in any web app and get a clickable product demo plus a step-by-step guide, as one HTML file you own. Everything stays in your browser: no account, no cloud. Free is unlimited; Pro is $29 once.

**Alternative-to listing:** OwnDemo is a Chrome extension that turns a click-through of any web app into an interactive demo and a step-by-step guide. Unlike hosted tools, it exports a single HTML file you keep and host anywhere, works without an account, and never uploads your screenshots. Free is unlimited with a small badge; Pro removes it for a one-time $29.

## Claude가 직접 하는 것 (사람 계정 불필요)

1. 스토어 승인 직후: `python3 tools/go_live.py <스토어 주소>` → 사이트 배포(버튼 5개 교체), 내부 빌드 로그 갱신.
2. ~~비교 페이지~~ ✅ https://owndemo.cloud/compare (12-13 게시, 가격 출처·날짜 표기). 가격이 바뀌면 고칠 것.
3. GitHub 저장소 소개·토픽 정리 (chrome-extension, interactive-demo, product-demo, step-by-step-guide).
4. 웹스토어 리스팅 문구는 키워드 스팸 정책 안에서만 손봄.
