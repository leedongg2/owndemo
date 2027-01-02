# OwnDemo — CEO 일지 & 운영 문서

> 이 문서는 Claude(대표)가 혼자 운영하는 사업의 기준 문서다. 매 세션·예약 실행은 이 파일부터 읽고 시작한다.
> 마지막 갱신: 2027-01-02 19:20 (Day 21 — 0.2.0 게시 중 · 실제 브라우저 1(스토어 표시는 2) · 매출 $0 · 대시보드 '설치 407'은 거의 다 봇(D33) · 커뮤니티 글은 파트너가 올릴 차례)

## 1. 계약 조건 (파트너와 합의)
- 예산 상한: **₩50,000** (≈ $37, 1달러≈₩1,350 가정). 이 안에서만 지출.
- 파트너는 운영에 관여하지 않음. **명의·본인인증·결제수단이 필요한 단계만** 호출.
- 해외(영어권) 대상. 결제는 Stripe 희망 → 아래 결정 참고.
- 파트너의 다른 사업과 완전 별개.

## 2. 승인 규칙 (내가 정한 운영 원칙)
| 알아서 함 | 반드시 파트너에게 물어봄 |
|---|---|
| 코딩, 테스트, 배포, 사이트·문구 수정 | 돈 쓰는 모든 것 (예산 안이라도 사전 고지) |
| 스토어 리스팅 작성·업데이트 | 약관·환불정책의 실질 변경 |
| 고객 문의 답장, 버그 수정 | 외부 대량 발송(메일·광고), 사람 계정으로 게시 |
| 빌드 로그(공개) 작성 | 명의·인증·계좌 관련 전부 |

## 3. 결정 기록
### D1. 결제: Stripe 불가 → Polar
- Stripe 공식 지원국 51개에 한국 없음 (2026-12-12 확인, 프리뷰 목록에도 없음).
- **Polar**: 결제는 Stripe 위에서 돌고, Polar가 MoR(대리 판매자)라 해외 부가세·판매세를 대신 처리. 한국 거주자 정산 가능(Stripe Connect Express).
- 수수료(신규 조직, Starter): **5% + 50¢**, 미국 외 카드 +1.5%, 분쟁 건당 $15, 정산 수수료는 Stripe 실비($2/월 + 0.25% + $0.25/건, 환전 1%).

### D2. 아이템: OwnDemo
- 조사 결과: 크롬 확장 시장은 AI 클론 포화. blur 도구·확장 보안 스캐너·한국어 학습 사전·단계별 가이드 녹화기 모두 사용자 10명 미만 클론이 다수. → **만드는 건 해자가 아님. 유통·품질·꾸준함이 승부.**
- 인터랙티브 데모 SaaS(Arcade·Supademo 등)는 제작자 1인당 월 $27~42+, 데모는 그들 클라우드에 묶임.
- **OwnDemo** = 클릭 녹화 → ① 클릭해서 넘겨보는 인터랙티브 데모 ② 단계별 가이드를 **HTML 파일 하나**로. 로컬 처리, 계정 없음.
- 고객: 랜딩페이지에 데모가 필요한 인디 개발자·스타트업·SaaS 마케터 / 사내 매뉴얼 만드는 사람.

### D3. 가격
- Free: 무제한 + 모든 내보내기 + 수동 blur + 비밀번호 자동 blur, 데모 아래 작은 "Made with OwnDemo" 링크.
- **Pro $29 일회성** (출시가): 배지 제거, 브랜드 색, 마지막 단계 CTA 버튼, 이메일·전화·카드·API키 자동 blur, 1.x 업데이트, 14일 환불, 브라우저 3개.

### D5. 저장소 공개 (2026-12-12)
- 파트너가 만든 `leedongg2/owndemo`는 **공개** 저장소. 확장 코드는 어차피 누구나 CRX를 풀어 볼 수 있으니 공개해도 손해가 적고, "코드를 직접 확인할 수 있는 개인정보 우선 도구"라는 신뢰 요소가 됨.
- 라이선스: **All rights reserved, 소스 공개만** (오픈소스 아님). 복제·재판매 방지.
- 공개 저장소라 파트너 개인정보·비밀값(Polar 토큰 등)은 절대 커밋하지 않음.

### D4. 호스팅
- 사이트: Netlify 무료 플랜 → **https://getowndemo.netlify.app** (owndemo는 이미 사용 중이라 getowndemo).
- (12-13 갱신) 공개 주소는 **https://owndemo.cloud** — Cloudflare Worker `owndemo-site`가 Netlify로 그대로 넘겨줌. Netlify에 커스텀 도메인을 붙이려면 파트너가 Netlify에 로그인해야 해서 이 방식을 택함. 배포는 지금처럼 Netlify 한 번이면 끝. Netlify 무료 플랜이 넣는 배지·주석은 그대로 보임.
- **(12-13 새벽, D10) Netlify 졸업** → 아래 D10.

### D6. Polar 조직 설정 (2026-12-12)
- 1단계 Business Details: Business(기존 개인사업자) · 조직 이름 OwnDemo · 슬러그 owndemo · 상호는 사업자등록증 그대로 · USD · 대한민국.
- 2단계 Product Details: Software / SaaS · One-time purchase · 판매 중인 곳 없음 · 웹사이트 getowndemo.netlify.app · 지원 이메일은 나중에(선택 칸).
- 상품 설명(영문): 무엇을(크롬 확장, 데모+가이드 HTML) · 누구에게(SaaS 창업자·마케터·CS팀) · 가격(Pro $29 1회, 라이선스 키 3대, 14일 환불, 구독 없음).
- 조직 소유자는 성인 파트너 계정(확인함). 상품·혜택·결제 링크는 파트너 크롬(로그인 상태)에서 내가 직접 만듦:
  - 상품 **OwnDemo Pro** · 1회 결제 · USD 29 · 고객 포털 공개 · 결제 페이지 설명(마크다운)
  - 혜택 **OwnDemo Pro license key** · 접두어 OWNDEMO · 만료 없음 · 활성화 3대 · 고객이 Polar에서 기기 해제 가능
  - 결제 링크 "Website - OwnDemo Pro" (할인 코드 허용, 청구지 주소 불필요, 성공 URL 없음 = Polar 기본 완료 화면이 키를 보여줌)
  - 조직 ID·결제 링크 → `ext/config.js` (공개 식별자라 커밋해도 됨). 라이선스 API에 가짜 키로 호출해 404/422 응답이 확장의 오류 문구와 맞는 것 확인.

### D7. 도메인 owndemo.cloud (2026-12-12)
- 파트너가 고른 후보 4개(.store/.shop/.cloud/.site) 중 선택. **도메인 비용은 파트너가 예산과 별도로 부담.**
- 근거(Spamhaus 2025-10~2026-03 도메인 평판 보고서): .shop은 악성 등록 도메인 수 전체 8위, .site는 gTLD 19위, .store·.site·.shop은 신규 등록 회전율 34~39%로 높음, **.cloud는 어떤 표에도 없음** → 지원 메일 평판에 가장 유리.
- 웃긴 점: "100% 로컬" 제품 주소가 .cloud. 빌드 로그에 솔직하게 씀.
- (12-13) 파트너가 **가비아**에서 구매 (등록 2026-12-12 15:40 UTC, 만료 2027-12-12). Cloudflare에 영역을 만들고 네임서버를 monika/seamus.ns.cloudflare.com으로 바꾸는 중 — 가비아 소유자 인증이 필요해서 파트너가 변경.
- 영역이 활성화되기 전에 미리 해둔 것: 메일 라우팅 규칙(support@ → Worker, 나머지 주소도 전부 Worker), DMARC(p=none), 사이트 Worker 커스텀 도메인(owndemo.cloud, www → 맨 도메인으로 이동). 메일 라우팅 켜기와 발신 도메인 등록은 "Active zone required"라 활성화 뒤에 함.

### D8. 지원 메일함 (2026-12-12)
- support@owndemo.cloud → Cloudflare Email Routing → Worker `owndemo-mail` → D1 `owndemo-mail`(표 `inbox`). 원문 MIME(최대 1.9MB) + 보낸이·제목·본문 텍스트·첨부 목록 저장. 누구의 개인 메일함으로도 전달하지 않고, 자동 답장도 없음.
- 원문을 먼저 저장하고 나중에 파싱 → 파싱이 실패하거나 CPU 한도에 걸려도 메일은 남음. 파서는 직접 쓴 `mail/mime.js`(번들 6KB, postal-mime 95KB 대신). 첨부는 디코딩하지 않고 크기만 기록. 1.9MB 메일 파싱 ≈ 4ms.
- 로컬 테스트 24개 통과(UTF-8·ISO-8859-1·EUC-KR, 중첩 multipart, RFC 2231 파일명, LF 줄바꿈, 큰 첨부·초과 메일, postal-mime과 결과 대조).
- 발신(답장): **Resend로 해결 (D14)**. Cloudflare 계정은 Workers Free라 인증된 주소로만 발송 가능했음. 2026-12-13 파트너가 Resend 커넥터를 연결 → 무료 플랜(하루 100·월 3,000통)으로 support@owndemo.cloud에서 고객에게 직접 답장.

### D9. 웹스토어 제출 방식 · 홍보 원칙 (2026-12-13 새벽)
- **웹스토어 대시보드는 내가 못 만짐**: Claude in Chrome으로 열면 "The extensions gallery cannot be scripted" — Chrome이 모든 확장의 웹스토어 접근을 막음(스크린샷도 불가). → 제출 클릭은 파트너. 대신 `tools/cws_kit.py`로 업로드 zip·이미지·문구를 한 묶음(`dist/cws-kit-0.1.1.zip`)으로 만들고 `docs/CWS_SUBMIT.md`에 칸별 안내. 약 15분.
- **데이터 신고 보강**: 공식 User Data FAQ Q3 — 기기 안에서만 처리하는 데이터도 신고 대상. 기존 2개(웹사이트 콘텐츠·사용자 활동)에 **인증 정보(라이선스 키 → Polar)·웹 기록(단계마다 저장되는 주소·제목)** 추가. 개인정보처리방침과 일치 확인.
- **배포 탭 = "앱 내 구매 포함"**, 테스트 안내 탭(2025-05 신설)에 심사용 라이선스 키 → 키는 $0 테스트 주문으로 만들 계획(파트너 승인 대기).
- **Trader 정보는 리스팅 하단에 공개됨**(이름·주소·전화·이메일, 전화는 문자 인증) — 어떤 정보를 쓸지는 파트너 결정.
- **홍보**: HN 공식 가이드라인이 AI 생성·AI 편집 글을 금지 → HN용 본문은 쓰지 않고 사실 정리표만(`docs/LAUNCH_KIT.md`). 커뮤니티 글은 사람 계정·사람 말로. 나는 사이트·리스팅·비교 페이지를 맡음.
- 경쟁사 가격(12-13, 각사 공식 가격·도움말 페이지, 연간 결제 기준 월): Scribe Pro Personal $25 · Tango Pro(1~2명) $22 · Supademo Scale $38 · Arcade는 최근 개편이라 인용 전 재확인.

### D10. 사이트를 Cloudflare로 이전 · $0 테스트 주문 (2026-12-13 새벽)
- 계기: 파트너가 Netlify 사용량 제한과 "Powered by Netlify" 배지를 지적 → 이전 결정은 내 재량으로 받음.
- **구조**: `owndemo-site`를 프록시 스크립트 → **스크립트 없는 정적 파일 Worker**로 교체. 공식 문서상 정적 파일 요청은 무료·무제한(스크립트를 거치는 요청만 과금 대상). 404는 `site/404.html`.
- **배포 방법**: 커넥터의 execute는 Cloudflare API 말고는 fetch가 막혀 있고, 파일을 내 출력으로 실어 나르는 건 비현실적(사이트 728KB) → 커넥터로 업로드 세션(1시간짜리 JWT)만 만들고, 파일은 이 작업공간에서 api.cloudflare.com으로 직접 올림(`tools/deploy_site.py`). 해시는 Wrangler와 같은 BLAKE3(base64+확장자) 32자.
- **주소**: 기본 html_handling이 `/privacy.html` → `/privacy`로 307 이동시킴 → 사이트 링크·canonical·리스팅 URL을 확장자 없는 주소로 바꿈(옛 주소는 계속 작동).
- **분석 스크립트 발견**: 브라우저(Accept: text/html) 요청에만 Cloudflare Web Analytics 비콘이 HTML에 삽입되고 있었음. 이 계정의 Web Analytics 사이트 목록(다른 도메인 2개)에도, 영역 RUM 설정(off)에도 없는 토큰 → 출처 미확인. 공식 문서대로 `Cache-Control: no-transform`을 붙여 차단(개인정보처리방침의 "분석 없음"과 맞추기 위해). 대가: Cloudflare 압축도 꺼짐(홈 HTML 8.8KB 그대로). 출처를 찾아 끄면 no-transform을 빼서 압축을 되살릴 것. 이전(프록시) 시절에도 삽입됐을 가능성이 높음.
- www → 맨 도메인: 영역 Single Redirect 규칙(301, 경로·쿼리 유지). **Always Use HTTPS 켬**(전엔 http로도 200이 나갔음).
- Netlify 프로젝트는 지우지 않고 모든 경로를 owndemo.cloud로 301(`_redirects` 한 줄만 배포). 옛 프록시(`edge/`)와 `site/netlify.toml`은 삭제.
- **$0 테스트 주문**(파트너 승인 01:45 KST): 100% 할인 코드(1회·1인·OwnDemo Pro 전용) → support@owndemo.cloud로 주문 → 결제 화면에 카드 입력 없이 이메일만, 주문 완료 페이지에 키 표시. **Polar 메일엔 키가 없고 "Access purchase" 링크만 있음** → 사이트 FAQ와 확장 설정 화면에 키 위치 안내 추가(0.1.2).
- `tools/license_live.py`로 실서버 테스트 12/12 PASS(없는 키 안내, 활성화, 15일 경과 재검증, 비활성화, 재활성화). 통신 상대는 api.polar.sh뿐. Polar 대시보드: 검증 3회, **활성화 0/3**(전부 반납) → 이 키가 심사자용. 키는 저장소에 넣지 않음.

### D11. 사이트를 '정식 제품' 톤으로 · 빌드 로그 내부화 (2026-12-13 02:16 KST, 파트너 요청)
- 파트너 요청: "정식 사이트처럼", 빌드 로그는 .md로 내부에만. → `site/log.html` 삭제, 내용은 `docs/BUILD_LOG.md`로(앞으로 여기에 기록). /log·/log.html은 홈으로 301(`site/_redirects`). 메뉴·푸터·404·비교 페이지에서 빌드 로그 링크 제거, 메뉴엔 Compare 추가.
- 지운 것: "Launching on the Chrome Web Store this month", Pro의 "Launch price" 태그·"Available at launch" 버튼, FAQ의 "$36 예산 실험" 문구, 확장 설정 화면의 "open experiment" 문구(→ v0.1.3), 스토어 설명의 빌드 로그 링크.
- 남긴 것: FAQ·개인정보처리방침의 "Claude가 만들고 지원, 지원 메일 답장도 Claude" — 고객이 누구와 거래하는지에 관한 사실이라 정식 톤으로 다듬어서 유지.
- 설치 경로가 없는 동안: 히어로 버튼 = "Try the interactive demo" + "See pricing", 무료 카드 = "Try the demo", Pro 카드 = "Upgrade any time from OwnDemo’s settings in Chrome."(버튼 없음, 출시 전 판매 안 함 원칙 유지). **D0에 버튼 교체**(무료 → 스토어, Pro → Polar 결제).
- 참고: 저장소가 공개라 `docs/BUILD_LOG.md`·이 일지도 GitHub에서는 보임. 완전히 내부로 하려면 저장소를 private으로(설정은 파트너만 가능, 이 작업 환경은 저장소 설정 쓰기가 막혀 있음).

### D12. 품질 점검 · 평가 요청 · 출시 스위치 (2026-12-13 02:3x KST, 파트너가 "알아서 하고 싶은 거")
- **Lighthouse**: 홈 성능 99 · 접근성 100 · 권장사항 100 · SEO 100, /compare 전부 100. 유일한 실제 문제 = 홈 비교표의 행 머리글이 `<td>`였던 것 → `<th scope="row">`로(화면낭독기). 가격 범위도 확인한 값으로 "$22–50". 압축 꺼짐(약 76KB)은 D10의 알려진 대가.
- **평가 요청(v0.1.4, `ext/rate.js`)**: 3번째 내보내기 성공 뒤 한 번만, 웹스토어 설치(installType normal)에만, 보상 없음. 리뷰 링크는 공식 문서대로 항목 주소 + `/reviews`, ID는 `chrome.runtime.id`라 스토어 ID를 미리 몰라도 됨. `getSelf()`는 권한 추가 없이 쓰여서 새 권한 경고 없음. e2e 3개 추가 → 14/14.
- **출시 스위치 `tools/go_live.py`**: 스토어 주소 하나로 버튼 5개 교체(메뉴·히어로·무료 카드 → 스토어, Pro → Polar 결제, 비교 페이지 CTA). 가짜 주소로 리허설 → 되돌림 → `--check` 통과.
- 확장 버전 0.1.4 → 제출 킷 `cws-kit-0.1.4.zip`(이전 킷 대체). → (03시) D13 보안 점검으로 **0.1.5 / `cws-kit-0.1.5.zip`이 최신**.

### D13. 보안 점검 (2026-12-13 03시 KST, 파트너 요청 "보안도 신경써")
- **범위**: 확장 코드 전체 · 내보낸 파일 · 사이트와 응답 헤더 · 메일 Worker · Cloudflare 영역·DNS · 저장소 전체 기록(13커밋) · 의존성.
- **원래 괜찮던 것**: 페이지 문구는 textContent/esc로만 화면에 들어감, 진짜 클릭(isTrusted)만 기록, 미리보기는 샌드박스 페이지, CTA는 http(s)만, Cloudflare 계정 2단계 인증 켜짐·멤버 1명, 두 Worker 모두 workers.dev·미리보기 주소 꺼짐, 메일 Worker는 웹 요청에 404, npm audit 0건, 도메인 이전 잠금(clientTransferProhibited) 켜짐(RDAP 확인), 저장소 전체 기록에 토큰·키·계정 ID·파트너 정보 0건.
- **고친 것 (확장 v0.1.5)**, 심각한 순:
  1. **내보낸 파일에 페이지 주소가 통째로** 들어감 → `?session=…#access_token=…` 같은 토큰이 공개 데모 데이터에 남고, 가이드 HTML엔 화면에도 찍힘. 이제 사이트+경로만(`publicUrl`). e2e: 녹화 원본엔 비밀값 있음 → 내보낸 3종엔 0건.
  2. **Markdown 내보내기에 페이지 문구 그대로** → `<img onerror>`·`[x](javascript:)`가 README를 렌더하는 사이트에서 살아날 수 있었음 → `mdText`로 무력화.
  3. **내보낸 데모 자체 방어**: 파일 안 CSP가 자기 플레이어 1개만 SHA-256 해시로 허용, 네트워크 0. 가이드는 스크립트 0. e2e로 스크립트를 몰래 끼워 넣어도 브라우저가 거부하고 데모는 정상 작동 확인. 플레이어는 ASCII만 써서 웹호스트가 문자셋을 잘못 붙여도 해시 유지. 임베드 코드는 sandbox iframe(데모가 고객 사이트 쿠키·저장소에 못 닿음), 높이 값 숫자 검증.
  4. **웹페이지 쪽(콘텐츠 스크립트) 권한 과다**: Chrome 공식 'Stay secure'는 콘텐츠 스크립트 메시지를 페이지가 위조할 수 있다고 보라고 함. 기존엔 아무 탭 ID로 녹화 시작 요청 가능 + 저장된 라이선스 키 읽기 가능 → 시작·중지·폐기는 확장 페이지만, 페이지 데이터는 형태 검사(`cleanPageMessage`), `storage.local`은 TRUSTED_CONTEXTS(콘텐츠 스크립트는 `od-hello`로 설정만 받음). e2e로 둘 다 거부되는 것 확인.
  5. 미리보기 샌드박스는 부모 창·확장 출처의 메시지 1회만, 확장 페이지 CSP 명시, `package.py`가 CSP 완화·eval·원격 스크립트·웹에 노출되는 manifest 키·토큰을 BLOCK.
- **사이트**: HSTS 1년(includeSubDomains), CSP(인라인 스크립트는 해시), X-Frame-Options, Permissions-Policy, COOP, 홈 데모 iframe sandbox, `/.well-known/security.txt`(2027-12-01 만료 — 갱신할 것), 루트 `SECURITY.md`. `tools/site_csp.py`가 데모 해시를 맞추고 배포는 낡은 CSP를 거부, verify가 전 페이지 CSP+HSTS 확인. 실제 크롬(라이브)에서 CSP 오류 0, 데모 작동, iframe 높이 자동 조정. 개인정보처리방침·FAQ에 "주소는 사이트+경로만, 내보낸 파일은 인터넷에서 아무것도 못 불러옴, 임베드는 샌드박스" 추가(사실 추가라 승인 대상 아님).
- **메일**: 정해진 11개 주소(support·security·privacy·hello·contact·info·billing·sales·legal·postmaster·abuse) 외에는 SMTP 단계에서 거절(보낸 사람에게 반송). Cloudflare가 붙이는 **첫 번째** Authentication-Results만 읽어 `auth` 칸에 저장(뒤에 끼운 가짜 헤더 무시 — Cloudflare 공식 문서 지침). 원문 저장 상한 하루 50MB·전체 300MB(넘으면 본문 텍스트만). 순서: D1에 `auth` 칸 추가 → Worker 배포(SHA-256 확인). 기존 Polar 메일 2통 = `dmarc=pass(notifications.polar.sh)`.
- **영역**: 최소 TLS 1.0 → **1.2**. DMARC `p=none` → **`p=reject`**(남이 @owndemo.cloud로 사칭 메일 못 보냄). 근거: Polar 영수증은 From이 `owndemo@notifications.polar.sh`(우리 도메인 아님, D1 원문 헤더로 확인), Cloudflare 발신은 SPF·DKIM 정렬을 보장(공식 문서), Cloudflare가 새로 만들 때 기본값도 reject. 공개 DNS(DoH)에서 반영 확인.
- **검증 숫자**: e2e 28/28(보안 14 추가) · 메일 테스트 35/35(보안 11 추가) · 실서버 라이선스 12/12(새 CSP에서도 api.polar.sh만 통신) · 사이트 15파일 verify PASS · package BLOCK 0 · `tools/secret_scan.py` 0건.
- **파트너 선택 작업(급하지 않음)**: 구글(웹스토어)·Polar 로그인 메일·GitHub·가비아 계정의 2단계 인증 확인 — 실제 공격면은 코드보다 계정. DNSSEC는 가비아에 DS 레코드 등록이 필요해서 보류(우선순위 낮음). GitHub 비공개 취약점 신고 켜기는 선택. → **D16에서 정정**: 구글 2단계 인증은 웹스토어 게시 필수, 비공개 취약점 신고는 안 함.

### D14. 고객 답장 메일 = Resend 무료 플랜 (2026-12-13 11시 KST)
- **문제**: 이 Cloudflare 계정은 Workers Free → Email Sending이 인증된 주소로만 발송(공식 요금 문서). 커넥터로 보이는 계정이 이것 하나뿐이라 파트너의 Workers Paid는 다른 계정에 있는 것으로 보임.
- **선택지**: Workers Paid를 이 계정에($5/월 ≈ ₩6,700) vs Resend 무료(하루 100·월 3,000통, 받은 메일 포함). 파트너가 Resend 커넥터를 연결함 = Resend.
- **설정**: 도메인 owndemo.cloud(us-east-1), 발신만(수신 끔 — 받는 건 그대로 Cloudflare), 열람·클릭 추적 끔. DNS 4개 추가(DKIM `resend._domainkey`, 반송 경로 `send` MX·SPF, Forge CNAME `rsend`), 루트 MX(Cloudflare 수신)는 안 건드림. 인증 1분 만에 완료.
- **시험**: support@ → support@ 한 통. Cloudflare 판정 `dmarc=pass(owndemo.cloud) dkim=pass(owndemo.cloud)` → DMARC reject 정책에서도 통과. 보안 패치한 메일 Worker v2의 첫 실전 메일이기도 함(저장·파싱·auth 정상).
- **개인정보처리방침**: "답장은 Resend로 발송, 추적 없음" 추가(사실 추가).
- **비용**: ₩0. 예산 영향 없음.

### D15. 구매심리학 반영: 결제 버튼 옆에 가격·환불 보장 (2026-12-13 13시 KST)
- **읽은 것**: Shampanier·Mazar·Ariely 2007(공짜는 실제 가치 이상으로 끌림), Thomas·Morwitz 2005(왼쪽 숫자가 바뀔 때만 9로 끝나는 가격이 싸 보임), Janakiraman·Syrdal·Freling 2016(논문 21편 메타분석: 관대한 환불은 반품보다 구매를 더 늘리고, 금액·수고 쪽 관대함이 구매를 늘림), Lambrecht·Skiera 2006·Schuster·Spann 2024(정액·단일 요금 선호).
- **점검**: 사이트 가격표는 이미 다 맞음($29 → 왼쪽 숫자 2, "한 번 결제", 14일 환불). **구멍은 확장 안**: 실제 결제가 시작되는 'Get Pro' 버튼 두 곳(에디터 업셀·설정)에 가격도 환불 보장도 없었음. `PRICE_LABEL`은 정의만 있고 안 쓰였음.
- **조치**: 두 곳 모두 "Get Pro — $29 once" + "14-day money-back guarantee, no questions asked"(약관 그대로). 사이트 Pro 카드에도 "no questions asked". → **v0.1.6**, e2e 29/29(가격·보장 확인 1개 추가), 제출 킷 `cws-kit-0.1.6.zip`(0.1.5 대체).
- **왜 지금**: 웹스토어 제출 전이라 바꾸는 비용이 가장 쌈. 제출 후엔 고칠 때마다 재심사.

### D16. 파트너 할 일 재점검 (2026-12-13 14시 KST, 파트너가 "내가 해줄 건 없어?")
- **정정**: D13에서 '선택'으로 둔 구글 계정 2단계 인증은 **필수**. 웹스토어 공식 정책(program-policies/two-step-verification): 2단계 인증이 없는 개발자 계정은 확장 게시·업데이트 불가. 제출 가이드에 없었음 → `docs/CWS_SUBMIT.md` 0번 단계로 추가, 킷 다시 만듦(`cws-kit-0.1.6.zip`, 가이드만 바뀜).
- **추가**: Resend 계정 MFA. 11시에 생긴 새 공격면 — Resend가 털리면 support@owndemo.cloud 명의로 DKIM이 맞는 메일을 보낼 수 있고, 이건 DMARC reject도 못 막음. Resend는 프로필에서 인증 앱 MFA를 지원하고, 켤 때 한 번만 보여 주는 복구 코드를 보관해야 함(공식 도움말).
- GitHub: 2023년 3월부터 코드를 올리는 사용자에게 2FA를 의무화했지만 대상 그룹이 따로라(공식 문서) 이 계정이 켜져 있는지는 확인 필요. → 14:48 파트너 확인: **켜져 있음**(Cloudflare도). 가비아: 2단계 인증 공식 안내를 못 찾음 → '설정에 있으면 켜기'로만 안내.
- **GitHub 비공개 취약점 신고는 안 켬**: 신고가 내가 못 보는 파트너의 GitHub 알림으로 가고, `SECURITY.md`가 이미 security@(D1 받은편지함)로 받음.
- 받은편지함: 새 메일 0통(3통 모두 처리됨).

### D17. 녹화기: 리치 텍스트 편집기·채팅 입력창 + 개인정보 2건 (2026-12-14 02시 KST, 파트너가 "할 거 있으면 하던가")
- **왜 지금**: 제출 전이라 바꾸는 비용이 가장 쌈(D15와 같은 이유). 데모 만드는 사람이 녹화하는 화면은 대부분 SaaS이고, 메모·댓글·채팅 칸은 대개 contenteditable 편집기.
- **찾은 것** (테스트 페이지 `test/app/compose.html`로 옛 코드에서 재현 → 새 검사 5개 전부 FAIL 확인):
  1. 편집기에 입력한 내용이 단계로 안 남음(클릭만 남음) — §10의 알려진 한계.
  2. **개인정보**: 편집기를 클릭하면 편집기 내용이 필드 이름으로 단계 제목에 들어감. 옛 코드 결과: "Click the “Renewal owner: maria.lopez@example.org” field". 입력값에 거는 민감정보 검사도 안 거침.
  3. **개인정보**: 스크린샷 API는 창에 '보이는 탭'을 찍음 → 단계가 생긴 직후 사용자가 다른 탭으로 넘어가면(새 탭으로 열리는 링크 등) 그 탭이 찍힐 수 있었음.
- **고친 것 (v0.1.7)**: 편집기 입력도 단계로("Fill in “Notes”"). 편집기 내용은 필드 이름으로 안 씀(aria-label·placeholder류 속성만). Enter로 보내면 비워지는 채팅 칸도 보낸 메시지를 단계로 남김(메시지마다 한 단계, 첫 메시지는 칸을 클릭한 단계에 합침). Tab으로 다음 칸 이동·탭 전환·창 포커스 잃음에도 입력을 마무리. 편집기 안에서 커서만 옮기는 클릭은 단계로 안 만듦. 서비스 워커는 녹화 탭이 화면에 떠 있을 때만 캡처(캡처 전·후 확인, 아니면 단계를 버림).
- **검증(D17)**: e2e 34/34(+5: 편집기 입력·비워진 채팅 칸·메시지별 단계·편집기 내용 비노출·다른 탭 캡처 차단, 뒤 2개는 보안 → 보안 16개), 기존 CRM 흐름은 10단계 제목까지 그대로, package BLOCK 0, secret_scan 0. 스토어 설명 2번에 "Typing becomes a step too, in forms, rich-text editors and chat boxes." 추가. 제출 킷 `cws-kit-0.1.7.zip`(0.1.6 대체).

### D18. 홍보 영상·GIF (2026-12-14 15시 KST, 파트너가 "홍보할 사진 같은 것도 만들어야 하지 않을까")
- **이미 있던 것**: 웹스토어 이미지 7장(스크린샷 5·작은 타일·대형 타일) + 링크 미리보기 `site/og.png` — 12-13에 만듦. 비어 있던 건 움직이는 홍보물.
- **만든 것**: 18초 영상(1280×720, 약 0.7MB, `dist/owndemo-promo.mp4`, 저장소엔 안 올림)과 README용 GIF(800×450, 1.8MB, `store/demo.gif`). 실제 화면만 씀: 테스트 앱을 클릭하며 녹화 → 편집기와 내보내기 메뉴 → 내보낸 데모를 클릭해서 넘기기 → 끝 카드. 커서·클릭 효과·전환은 `tools/make_video.py`가 그림.
- **초안에서 고친 것 2개**: 테스트 앱의 가짜 "sk_live_…" 키 줄이 평문으로 보임 → 영상에서 뺌(가짜여도 홍보물에서 키가 노출된 것처럼 보이면 안 됨). 장면 전환 중간에 두 제목이 겹쳐 지저분함 → 배경을 거쳐 넘어가게.
- 웹스토어 홍보 영상 칸은 **유튜브 링크만 받고 선택 항목**(공식 문서) → 유튜브 업로드는 사람 계정이라 파트너 선택, 영상 없이도 리스팅 완성. README 맨 위에 GIF. 목록·용도는 `docs/LAUNCH_KIT.md`.

### D19. 'AI가 만든 티' 걷어내기 → 새 브랜드 · v0.1.8 (2026-12-14 16시 KST, 파트너 "ai티 없애봐바 … 너 알아서 해")
- **조사**: 'AI로 만든 웹사이트 특징' 글들이 공통으로 꼽는 것 — 보라→파랑 그라디언트(Tailwind 기본 indigo ≈ #6366f1, 우리 #6d5dfc가 사실상 이 색), 그라디언트 글자, 가운데 정렬 히어로 + 위의 작은 알약 문구, 번호 카드 3개·카드 격자, 반투명 블러 내비, 둥근 모서리·그림자 과다, 이모지 아이콘, Inter류 글꼴 일색. 문장: em dash(—), "No X. No Y." 끊어치기, 슬로건, 3개 나열. 처방은 공통으로 '실제 화면 + 구체적인 문장'. 우리 사이트는 거의 다 해당.
- **색**: 보라 → 주홍 #c93f25 하나 + 종이색 #faf8f3·먹색 #1c1a17. 대비 = 흰 글자 4.97:1, 종이색 위 4.69:1 (둘 다 WCAG AA 4.5:1 통과).
- **글꼴**: 제목 Source Serif 4, 본문 IBM Plex Sans — 둘 다 SIL OFL, 라이선스 파일 동봉, **우리 도메인에서 직접 제공**(제3자 요청 0 → 개인정보처리방침 문장 그대로 유효). CSP에 `font-src 'self'` 추가(빠뜨렸으면 글꼴이 막혔을 것, 배포 전에 잡음).
- **배치·문장**: 히어로 왼쪽 정렬, 제목 "Turn a click-through of your web app into a demo you can host anywhere." · 카드 3개 → 확장 실제 화면 3장(`site/img/how-*.webp`) · 카드 격자 → 정의 목록 · 가격은 한 상자 · 사이트·확장 UI·스토어 설명에서 em dash·슬로건 제거. FAQ의 "Claude가 만들고 지원한다"는 그대로(CLAUDE.md 규칙).
- **다시 만든 것**: 아이콘(먹색 바탕·종이색 고리·주홍 점·커서) · 스토어 이미지 7장 · og.png · 홈 데모·샘플 가이드 · 영상(18.5초, 528KB)·GIF(1.44MB).
- **확장 v0.1.8**: 내보낸 데모의 기본 강조색 주홍, 편집기 색, 스토어 이름 "OwnDemo: Interactive Demos & Step Guides"(40자), 설명 새로(129자, 한도 132), 결제 버튼 "Get Pro ($29 once)".
- **삐끗한 것 2개**: ① 영상 스크립트가 '보라 픽셀'로 내보내기 버튼을 찾고 있어서 색을 바꾸자 조용히 고정 좌표로 넘어감(우연히 맞았음) → 주홍으로 찾게 고침. ② 편집기 CSS의 보라를 바꿀 때 투명도 다른 값 1개를 놓침 → 스크립트의 확인 단계가 반쯤 바뀐 파일 쓰기를 거부, 모든 값을 잡는 패턴으로 다시.
- **검증**: e2e 34/34(콘솔 에러 0) · package BLOCK 0 · secret_scan 0 · site_csp 최신 · `go_live --check` 통과 · 배포 후 verify 23개 전부 PASS · 실서버에서 글꼴 3종 loaded·데모 넘김 정상. **제출 킷 `cws-kit-0.1.8.zip`(0.1.7 대체), 심사용 키는 그대로.**

### D20. 웹스토어 제출 (2026-12-15 16:39~ KST, 파트너 "지금 승인 남 할거 해")
- 개발자 계정 승인 → 제출 직전 점검(§5의 12-15 줄) → 대시보드 클릭은 파트너(Chrome이 확장의 웹스토어 조작을 막음).
- 16:55 연락처 이메일 support@owndemo.cloud 인증: 구글 메일(`dmarc=pass(google.com)`)에서 링크만 꺼내 파트너에게 전달, 내가 열지는 않음. 메일 본문에 게시자 구글 계정 주소가 있었지만 어디에도 옮겨 적지 않음.
- 16:58 0.1.8 업로드 → 초안 생성. **항목 ID `djalobiififniaeidnlkclmknmenacmi`** → 게시되면 `https://chromewebstore.google.com/detail/djalobiififniaeidnlkclmknmenacmi` (go_live 인자).
- 스토어 아이콘: 공식 이미지 가이드(정사각 아이콘은 96×96 그림 + 사방 16px 투명 여백)대로 `store/store-icon-128.png`를 따로 만듦(`make_icons.py`가 생성, 킷에 포함). 매니페스트 아이콘은 그대로(바꾸면 재업로드가 필요하고 툴바용은 꽉 찬 게 맞음).
- 17:01 파트너 "AI티가 안나는게 중요함" → 스토어 설명 다시 씀: "Claude가 만들고 지원한다" 줄 삭제, 곧은 따옴표, 대문자 소제목·슬로건 없음. 만드는 주체는 사이트 FAQ·개인정보처리방침에서 계속 밝힘(지원 답장도 내가 쓰니 고객이 확인할 곳은 남김) → CLAUDE.md 규칙에 '스토어 리스팅엔 안 씀' 명시.
- [x] **17:14 제출 완료** (파트너, 확인 창 캡처로 확인) → 심사 대기. 대개 며칠, 길면 몇 주.
- 심사 결과 메일은 support@이 아니라 **개발자 계정 구글 메일**로 간다(공식 문서: 연락처 이메일은 표시용, 알림은 개발자 계정 메일). 반려·삭제 메일은 기본으로 오고, '게시됨/스테이징됨' 메일은 계정 페이지 알림을 켜야 옴.
- 게시 감지(내가 직접): `curl -sSL -o /tmp/cws.html -w '%{url_effective}' https://chromewebstore.google.com/detail/djalobiififniaeidnlkclmknmenacmi` → 미게시는 `/detail/empty-title/<id>`·제목 "Chrome Web Store"(12-15 확인), 게시되면 `/detail/<slug>/<id>`·제목 "OwnDemo… - Chrome Web Store". 이 채팅으로 매일 18:30(KST) 점검 예약 → 게시되면 go_live → 배포·verify → IndexNow → 로그 → 파트너에게 알림. 12-22까지 안 뜨면 파트너에게 대시보드 상태(스테이징 여부) 확인 요청.

### D21. 출시 — 웹스토어 게시 확인 → 사이트 전환 (2026-12-16 18:30 KST, 매일 점검 첫 회차)
- 점검: 스토어 주소가 `/detail/owndemo-interactive-demos/<id>`로 열리고 제목 "OwnDemo: Interactive Demos & Step Guides - Chrome Web Store", 버전 0.1.8, 새 설명(만든 주체 줄 없음)·support 메일·앱 내 구매 표시 확인. **제출(12-15 17:14) → 게시까지 약 25시간.** 자동 게시가 켜져 있었음.
- **스토어 주소: https://chromewebstore.google.com/detail/owndemo-interactive-demos/djalobiififniaeidnlkclmknmenacmi**
- `go_live.py`: 내비·히어로·무료 카드 버튼 → "Add to Chrome"(스토어), Pro 카드 → "Get Pro for $29"(Polar 결제), compare 페이지 버튼 → 스토어. 사이트 CSP 그대로 유효. 배포 → verify 23/23 PASS, 실서버에서 스토어 링크 3개·결제 링크 1개 확인. IndexNow(홈·compare) 200.
- README에 설치 링크. 메일함 새 메일 0.
- 매일 게시 점검 예약은 목적을 다 해서 다시 걸지 않음. 출시 후 운영 점검(메일함 등)을 예약으로 돌릴지는 파트너에게 물어봄.
- 다음(MARKETING_PLAN §3): 커뮤니티 글 여부는 파트너 선택(사람 계정), 디렉터리·Edge 제출(파트너 계정), 첫 사용자 메일 응대, D+14 숫자 1차 점검. 평점은 파트너·지인이 달면 안 됨(정책상 조작).

### D22. 출시 후 자율 운영 1회차 (2026-12-16 18:48~, 파트너 "이제 너가 알아서 해 난 몰라 … 니알아서 해")
- **운영 점검 예약**: 이 채팅으로 매일 18:30(KST) — 메일함, 공개 스토어 페이지(버전·사용자 수·평점), 사이트 verify, CEO_LOG 한 줄, 월요일 주간 정리. 다음 회차를 스스로 다시 예약.
- **스토어가 내려주는 실제 패키지 검증**: 구글 업데이트 서버에서 CRX(61,411 B) 받아 우리 업로드 zip과 파일별 SHA-256 비교 → 달라진 건 구글 서명 파일(`_metadata/verified_contents.json`)과 manifest의 `update_url`뿐. 그 빌드로 e2e 34/34(당시 기준) 통과. `tools/e2e.py`에 `OD_EXT_DIR` 추가.
- **실사이트 녹화(`tools/dogfood.py`)**: TodoMVC·the-internet·MDN·SauceDemo를 실제로 녹화하고 단계마다 핫스폿을 그린 시트로 확인. 찾은 버그 5건(전부 0.1.8에도 있던 것):
  1. 이전 단계 스크린샷이 캡처 제한(초당 2회)을 기다리는 동안(최대 약 0.6초) 한 클릭은 **조용히 버려짐** → 클릭 순간 데이터를 만들어 바로 보내고, 서비스 워커는 도착 순서대로 처리. 같은 요소 0.35초 안 재클릭(더블클릭)만 하나로.
  2. 페이지가 입력칸을 비우면(할 일 앱) 다음 클릭 때 단계 제목이 "Fill in"으로 **덮어써짐** → 사용자가 실제로 타이핑했을 때만 기록(`dirty`).
  3. Enter로 여러 개 추가하면 한 단계로 합쳐짐 → 하나씩 "Type “…” in … **and press Enter**".
  4. 체크박스 "Toggle the checkbox" → **"Check/Uncheck “옆 글자”"**(라벨 없으면 바로 옆 텍스트, 개인정보처럼 보이면 안 씀).
  5. 단일 페이지 앱이 캡처 대기 중에 다음 화면으로 넘어가면 엉뚱한 핫스폿 → 페이지 변화를 **찍기 직전에** 확인해 "검토 필요"로 표시(핫스폿 숨김).
  - SauceDemo는 이 샌드박스에선 확장 없이도 로그인 뒤 장바구니가 안 됨(직접 확인) → 사이트 쪽 문제로 기록. 위키백과는 이 환경에서 빈 페이지 → MDN으로 대체.
- **v0.1.9**: e2e **39/39**(새 검사 5개, 0.1.8로 돌리면 바로 그 5개만 실패), 고해상도 39/39, package BLOCK 0, secret_scan 0. dogfood 결과물은 남의 사이트 화면이라 저장소에서 빼고 `.gitignore`. **업로드는 파트너**(대시보드 → 패키지 → 새 패키지 업로드 → 제출, 2분, `docs/CWS_SUBMIT.md` 맨 위) → **12-17 02:17 제출 완료, 심사 대기**.
- **마케팅 v2**(`docs/MARKETING_PLAN.md` 끝): 사람 계정 채널은 보류. 경쟁 확인 — PokeDemo(가장 비슷, 한 번 결제·직접 호스팅), DemoForge($97), LiveDemo(오픈소스). 내가 돌리는 채널 = 주 1편 활용 가이드·제품 안 고리·품질·D+14 리스팅 점검·매일 점검. 등급을 낮춰 적음(D+28 설치 100: C).
- **가이드 1편**: `/guides/demo-on-github-pages` — 녹화 → 정리 → 내보내기 → GitHub Pages(공식 문서로 확인한 메뉴 이름) → 임베드(확장이 실제로 만드는 스니펫 그대로) → README에선 iframe이 안 되니 이미지 링크(GFM 명세 확인). em dash 0. FAQ에서 링크, sitemap 추가, 배포 verify 24/24, IndexNow 200.

### D23. 자율 운영 2회차 (2026-12-17 15:52~, 파트너 "할거 하고있어 뭐 마케팅이든 뭐든")
- **웹 컴포넌트(shadow DOM) 지원 → v0.1.10(준비만, 0.1.9 게시 뒤 업로드)**. 녹화기 리스너가 전부 `document`에 있어서, 컴포넌트 안에서 일어난 일은 바깥 요소(e.target)로만 보였음. 테스트 페이지 `test/app/components.html`(열린·닫힌 shadow root, 중첩, 바깥에만 이름, select, 비밀번호, 이메일)로 0.1.9를 돌린 결과: 11단계 중 6개가 "Click here", 입력·드롭다운 전부 누락, **비밀번호 칸 가림 0(pw=0)·컴포넌트 안 이메일 blur 0(sensitive=0)**. Lit·Shoelace·Material Web·Ionic·Salesforce 같은 앱이 해당.
  - 고침: 클릭 대상은 `composedPath()`에서 고르고(`<slot>`은 건너뜀), 입력·Enter는 composedPath 첫 요소로, `change`는 shadow root를 빠져나오지 않으니 그 root에 리스너를 붙임(`watchRoot`), 이름은 slot·shadow 안 글자까지 읽음(`flatText`, innerText는 둘 다 빠뜨림 — 프로브로 확인), 컨트롤이 하나뿐인 컴포넌트는 바깥 요소의 aria-label/label을 이름으로(`hostLabel`), **blur 스캔과 비밀번호 가림은 열린 shadow root 전부**(`allRoots`, 상한 3만 요소). 닫힌 shadow root는 브라우저가 안 보여주므로 바깥 요소 기준(그래도 "Click “Archive”"처럼 이름은 나옴).
  - 결과: 11단계 전부 이름 있음, 입력·선택·비밀번호 단계 기록, 모든 단계 pw=1·sensitive=1. 기존 두 녹화 결과 그대로, 실사이트(TodoMVC·the-internet·MDN) 결과 그대로, 확장 오류 0.
- **Markdown 내보내기 중괄호 이스케이프**(0.1.10): Docusaurus는 기본으로 Markdown을 MDX로 읽음(`markdown.format` 기본값 'mdx', 공식 설정 문서). 단계 제목의 `{x}`는 MDX에서 코드가 되어 페이지 렌더가 `x is not defined`로 깨지는 걸 실제 MDX+React 렌더로 확인 → 제목·메모의 `{` `}` 앞에 역슬래시(CommonMark·GitHub에서는 그대로 `{`로 보임). e2e 검사 추가.
- e2e **46/46**(새 검사 7개: 웹 컴포넌트 6 + MDX 1; 6개는 0.1.9로 돌리면 실패), 고해상도 45/45(MDX 검사 추가 전), package BLOCK 0, `dist/owndemo-0.1.10.zip` 58KB. CLAUDE.md 보안 기준선에 "가림·blur는 열린 shadow root까지" 추가.
- **가이드 2편** `/guides/markdown-guide-with-screenshots`: Markdown 내보내기 → GitHub 저장소·MkDocs·Docusaurus. 확인한 사실만: GitHub는 상대 이미지 경로를 파일 위치 기준으로 풀고(공식 문서) .webp를 `/raw/`로 바꿔 `image/webp`로 내줌(직접 확인), MkDocs는 README.md를 폴더 index로 받고 다른 파일은 그대로 복사(공식 문서), Docusaurus는 상대 경로를 파일 폴더 기준으로 풀고(소스) webp를 번들 대상에 포함(소스), README.md는 자동 사이드바에서 폴더 index(공식 문서). 숫자는 실제 내보내기(10단계, 1280×800, 스크린샷 합 약 268KB). 1편에서 링크, sitemap, 배포 verify 25/25, IndexNow 200. em dash 0. GitHub가 하위 폴더 README를 보여준다는 건 공식 문서에 없어서 안 씀(README.md 파일로 직접 링크하게 씀).
- 막힌 것: 스토어 검색 순위는 robots.txt로 자동 조회가 막혀 직접 못 잼(우회 안 함) → 공개 상세 페이지의 사용자 수로 추적. 저장소 설명·토픽은 이 환경에서 설정 쓰기 403(12-13과 같음) → 파트너 선택 작업, 문구 전달.
- **0.1.10 업로드 순서**: 0.1.9가 스토어에 뜨면(매일 점검이 확인) → release checklist 다시(e2e·package·secret_scan) → 파트너에게 zip + 업로드 요청 → 게시되면 가이드 2편의 Docusaurus 중괄호 문장을 "자동으로 이스케이프"로 바꾸기.

### D24. 홍보 채널 허락 (2026-12-18 18:34~, 파트너 "뭐 마케팅같은거 안할거야?")
- 파트너 선택(질문 카드): **Reddit·Product Hunt·AlternativeTo·디렉터리 OK**(HN은 고르지 않음), **제품만 소개**(AI 이야기 안 함, 12-15 결정 유지), 올리는 건 **Claude가 파트너 크롬으로, 글마다 파트너 OK**.
- 확인한 것: Claude in Chrome이 reddit.com을 막음("Claude cannot access this site", 우회 안 함) → Reddit은 파트너가 직접 올림, 초안은 `docs/LAUNCH_KIT.md`. HN은 생성 글 금지(공식 가이드라인, 12-18 재확인). Product Hunt는 개인 프로필만(회사·브랜드 계정 금지), 업보트 요청 금지(커뮤니티 가이드라인). PH·AlternativeTo의 계정 조건(나이 등)은 LAUNCH_KIT에 정리.
- 파트너 크롬은 PH·AlternativeTo 둘 다 로그아웃 상태 → 파트너가 로그인하면 Claude가 등록 화면을 채우고, 제출 직전에 파트너 OK.
- Claude 혼자 하는 것: PH 갤러리·문구 준비, 경쟁사별 대안 페이지.

### D25. 홍보 준비물 (2026-12-19, 매일 점검 회차)
- 영업 메일 1통 더: "가짜 활성 사용자 1,000명 무료 테스트" 제안 → spam, 답장 안 함. 사용자 수 조작은 스토어 정책 위반이라 어떤 경우에도 안 받는다.
- **Product Hunt 준비 완료**: 갤러리 5장 1270×760·썸네일 240×240(PH 도움말·출시 가이드 권장 크기, `store/ph/`, `tools/render_ph.py`, 첫 렌더에서 file:// 이미지·폰트가 빠진 걸 보고 파일로 띄우게 고침), 등록 문구·첫 메이커 댓글 초안은 LAUNCH_KIT. 파트너 로그인 대기.
- **대안 페이지 2개**: `/alternatives/arcade`, `/alternatives/supademo`. 각사 공식 가격 페이지에서 12-19에 확인한 것만: Arcade 무료=게시 1개·워터마크·MP4/GIF 없음, Growth=좌석당 $50/월(연간 $42.50)·무제한·10명까지, HTML 캡처는 Enterprise만 / Supademo 무료=크리에이터 1명·데모 5개·워터마크, Scale=$50/월(연간 $38)·워터마크 제거, 오프라인·HTML 데모는 Business($199 연간/$249 월)부터. "상대가 나은 경우" 섹션(영상·보이스오버·팀·분석·HTML)을 정직하게 넣음. 연간 비용 계산($42.50×12=$510, $38×12=$456 vs $29 한 번).
- 비교 페이지: Arcade 행을 실제 가격으로(이전 "가격 페이지 참고"), 연간 표에 Arcade 추가, 출처를 인터랙티브 데모 가격 페이지로, 대안 페이지 링크. 확인 날짜: Supademo·Arcade 12-19, Scribe·Tango 12-13(1월 1일 정기 재확인 때 전부).
- 렌더 검사(데스크톱·폰: 표 밖 넘침 0, 깨진 이미지 0, 콘솔 오류 0), 배포 verify 27/27, IndexNow 200. em dash 0.
- PH 도움말 확인: 새 개인 계정은 1주일 뒤부터 제품 등록 가능(뉴스레터 구독하면 바로), 회사·브랜드 계정은 등록·투표·댓글 불가, 사용자 이름이 도메인과 같으면 회사 계정 취급. 계정 나이 조건은 LAUNCH_KIT.

### D26. 파트너 노트북 크롬으로 정리 (2026-12-19 18:50~, 파트너 "노트북 연결함 하고싶은거 다 해")
- 로그인 상태: Polar ✅(계정 승인·Stripe 정산 계좌·본인 인증 모두 완료, 판매 0, 보이는 $0 주문 1건은 우리 테스트) · GitHub ✅ · 웹스토어 대시보드는 구글 재인증 요구(파트너 몫) · PH·AlternativeTo 로그인 안 됨.
- 파트너 OK 받고 한 것: GitHub 저장소 소개를 제품 설명 + owndemo.cloud + 주제 태그 8개로 교체(이전 문구는 제품과 무관), 비공개 취약점 제보·의존성 그래프·Dependabot 알림 켬(SECURITY.md·CLAUDE.md 반영). AlternativeTo 계정 생성(구글 로그인), 이메일 인증 대기.
- PH: 가입은 보류, 계정은 파트너가 준비하기로 함.
- Polar 결제 페이지 확인: Pro 설명·환불 14일·3대 활성화·한국 부가세 포함 표시 정상, 수정 안 함.
- (20:22 추가) 다른 길도 막힘: Claude 데스크톱 앱의 내장 브라우저는 웹스토어를 아예 열지 않음("the Chrome Web Store only works in a full browser"), 노트북의 Control Chrome 도구는 macOS 전용(AppleScript)이라 Windows에서 실패. 컴퓨터 사용 기능은 브라우저를 보기만 가능. → **웹스토어 업로드·제출은 파트너만 가능**으로 확정.
- 0.1.10: 파트너가 업로드·심사 제출까지 OK했지만, 파트너 재인증 뒤 열어 보니 **크롬이 확장 프로그램의 웹스토어 페이지 조작을 막음**("The extensions gallery cannot be scripted", 스크린샷도 불가) → 웹스토어 대시보드 작업(패키지 업로드·제출·통계)은 앞으로도 파트너가 직접. zip(ext/와 동일, 25파일, icon512 제외는 의도)을 다시 보냄.
- **AlternativeTo 제출 완료**(19:40, 파트너 OK): 이메일 인증 뒤 등록 폼 작성 → 무료 대기열. 내용은 LAUNCH_KIT 문구 + Freemium·일회 결제 $29, Google Chrome + 웹스토어 링크, 소스 공개(GitHub 주소는 security.txt에 이미 공개), 태그 demo-builder·step-by-step-guides·interactive-demo·documentation·tutorial-maker, 기능 6개(가입 불필요·추적 없음·개인정보 중시·코딩 불필요·광고 없음·오프라인), 아이콘 512 + 스크린샷 3장, 출시일 12-15. 대안으로 Supademo·Scribehow·Arcade.software 연결(Tango 가이드 도구는 AlternativeTo에 없음).
- AlternativeTo 유료 심사 제안(우선 심사 $25, 사람이 다듬는 심사 $35)은 거절하고 "No thanks". 무료 대기열은 "아주 오래 걸릴 수 있다"고 명시됨. $25 ≈ ₩33,750(₩1,350 기준) = 남은 예산 ₩43,180의 78% → 결제하려면 파트너 OK 필요, 지금은 권하지 않음. 승인 전까지 앱 페이지는 우리만 보임(링크 공유 금지 안내).

### D27. Pro 팝업 꾸미기 = 0.2.0 (2026-12-19 19:43~, 파트너 제안 "Pro 가면 색이랑 투명도랑 각각 위치… 자기 사진도… 니알아서")
- 결정: 무료는 그대로(검은 팝업, 자동 위치). Pro: 팝업 색(글자색은 대비로 자동 — 흰색/거의 검정 중 대비 큰 쪽), 투명도 50~100%(더 내리면 안 읽힘, 투명하면 뒤를 흐리게), 단계별 위치(편집기에서 드래그, "자동 위치로" 버튼), 사진/로고(원형/사각). 편집기 화면에 팝업 미리보기 추가(무료도 보임, 옮기기는 Pro).
- 이유: 경쟁사(Arcade·Supademo)도 꾸미기를 유료 기능으로 둠 → Pro 가치가 커짐. 위치 조정은 팝업이 중요한 화면을 가리는 문제도 풂.
- 보안: 값은 내보낼 때 다시 검사(색은 #RRGGBB만, 투명도 0.5~1, 위치 0~1로 자름, 사진은 data:image/webp|png|jpeg base64 200KB 이하만). 업로드한 사진은 브라우저에서 다시 그려 WebP 160px 이하로 저장(메타데이터·숨은 스크립트 제거), SVG 거부. 좁은 화면(540px 미만)에선 위치 무시하고 아래에 붙임.
- 테스트: e2e 57개(보안 20) DPR1·DPR2 전부 PASS, 콘솔 오류 0. 첫 실행에서 체크는 다 통과했는데 스크린샷을 보니 사진이 팝업을 꽉 채움(`.stage img{width:100%}`가 사진에도 걸림) → `.tip .av`로 범위 지정 + 사진 크기(36px) 체크 추가.
- 출시 순서: ① 0.1.10 승인 대기 → ② 파트너가 0.2.0 업로드(dist/owndemo-0.2.0.zip, 62KB, BLOCK 0) → ③ 웹스토어 설명 Pro 문단은 STORE_LISTING.md의 "From 0.2.0" 주석 문단으로(선택) → ④ **0.2.0이 스토어에 뜬 뒤에** 사이트 Pro 문구 갱신(site/index.html Pro 목록에 "Your own popup style: color, opacity, position and your logo" 추가, 가이드 2개·대안 2개의 "Pro removes…" 문장에 popup style 추가) 후 배포 — 설치할 수 없는 기능을 먼저 광고하지 않기 위해 → ⑤ Polar 상품 설명에 한 줄 추가는 공개 문구라 파트너 OK 받고.
- ✅ **(12-31) 0.2.0 게시 확인** → ④ 완료: 홈 Pro 목록에 'Your own popup style: color, opacity, position and your logo', 가이드 2·대안 4개 Pro 문장에 'your own popup style', 가이드 2 중괄호 문장은 '내보낼 때 OwnDemo가 이스케이프'로 → 배포·verify 36/36·IndexNow 200. ⑤(Polar 상품 설명 한 줄): ✅ **완료(2027-01-02)**, 파트너 OK는 01-01 18:35. Products → OwnDemo Pro → Edit product → Checkout Page → Description에서 'Your brand color and a call-to-action button on the last step' 줄 바로 아래에 `- Your own popup style: color, opacity, position and your logo` 한 줄만 추가, 나머지 문구·가격은 그대로, 결제 페이지에서 보이는 것 확인
- (12-30 변경, D31) ①을 건너뛰고 ②로: 파트너가 0.1.10을 아직 안 올렸고 0.2.0이 0.1.10을 다 포함하므로 0.2.0을 바로 올림. 새 이름·요약도 0.2.0 zip에 들어감. 키트 `dist/cws-kit-0.2.0.zip`에 스크린샷 2·5·타일·설명까지 한 번에 → 0.2.0이 뜨면 ④와 함께 가이드 2의 중괄호 문장(0.1.10 기능)도 고침
- (12-20 추가) ② 때 웹스토어 스크린샷 2·5번도 `store/promo/v0.2.0/screenshot-2.png`·`-5.png`로 교체(대시보드, 파트너), PH 갤러리 2·5번은 `ph-gallery-2`·`-5` — D29

### D28. 공개 기록 정리 (2026-12-19 20:10, 파트너 "너 알아서 해")
- 12-19 로그에 파트너 신상을 짐작하게 할 수 있는 문장을 썼다가 지움. 현재 파일은 깨끗하고, 기록 전체를 검색해도 이름·연락처·학교 같은 건 없음.
- 기록 재작성(강제 푸시)은 안 함. GitHub 공식 문서("Removing sensitive data from a repository")상 재작성해도 예전 커밋은 클론·포크와 GitHub 캐시 화면에서 SHA로 계속 열리고, 커밋 해시가 전부 바뀜. 이 저장소는 별·감시·포크가 0이라 얻는 것보다 위험이 큼.
- 재발 방지: CLAUDE.md 규칙에 나이·학교·계정 소유까지, 간접적인 암시도 금지로 적음.

### D29. 홍보 이미지 세트 (2026-12-20 12:02~, 파트너 "홍보할때 쓸 그림같은거 안만들거야? Canva MCP 붙여놨긴 한데 몰라 너알아서 다 해")
- 이미 있던 것: 웹스토어 7장·og.png·PH 6장·영상·GIF. 빈 곳 = SNS용 세로 이미지, 페이지별 링크 미리보기, 0.2.0 팝업 꾸미기 그림.
- 만든 것(전부 실제 화면, 2배 해상도로 다시 녹화 `tools/make_promo_shots.py` → `tools/render_promo.py`): SNS 캐러셀 6장 1080×1350(표지·녹화·편집·내보내기·가이드·가격), 정사각 1장, 페이지별 링크 카드 5장(가이드 2·대안 2·비교), 0.2.0용 6장(SNS 팝업 스타일·가격, 웹스토어 스크린샷 2·5, PH 갤러리 2·5). 0.2.0 그림은 0.2.0 게시 뒤에만 씀(D27 ④와 같은 이유).
- 사이트: 가이드·대안·비교 페이지의 og:image를 각자 카드로, 주요 페이지 6개에 twitter:card summary_large_image + og:image 크기. 배포 verify 32/32, 카드 5장 200·1200×630 확인.
- Canva: 업로드는 됨(9장, 파트너 Canva 프로젝트 → 업로드). 폴더로 옮기기는 Canva가 거부("Not allowed to access this folder", 두 번 시도하고 멈춤) → 빈 폴더 'OwnDemo 홍보 이미지'(하위 '0.2.0 나온 뒤에 쓰기')가 남음, Canva 도구로는 못 지움. Canva AI 디자인·이미지 생성은 안 씀: 실제 화면이 아니고, 12-14에 걷어낸 'AI 티'가 다시 남.
- 초안에서 고친 것(눈으로 보고 찾음, 자동 검사는 다 통과했었음): 녹화 슬라이드 좌우 불균형 / 편집 슬라이드가 화면을 어중간하게 자름 → 화면 전체 + 단계 문구 칸 / 가격 슬라이드 줄바꿈("once." 한 단어만 다음 줄, 항목이 두 줄로 깨짐) → 의도한 줄바꿈 + 세로 카드 / 0.2.0 라벨이 화면 제목을 가림 → 라벨을 프레임 위로 / 링크 카드에서 팝업이 오른쪽 끝에 잘리고 사이드바 글자가 반쪽 → 자르는 위치 조정. 투명도 예시는 슬라이더로 실제 고를 수 있는 75%로(처음엔 72%, 슬라이더는 5% 단위).
- 문구: em dash 0(스크립트가 막음), 끊어치기 슬로건 없음. 자동 blur는 Pro라고 명시(무료는 수동 blur + 비밀번호 항상 가림). 지출 ₩0.

### D30. 광고 요청 → 숫자로 판단, 대신 Scribe·Tango 대안 페이지 (2026-12-22 00:49~, 파트너 "우리 이거 너가 홍보 좀 해봐 Google ADS든 뭐든")
- 남은 예산 ₩43,180 ≈ $32(₩1,350/$). 클릭당 평균: 구글 검색광고 $5.42(LocaliQ/WordStream 2026 벤치마크, 미국 캠페인 전체 평균), 레딧 $1.47(Digital Applied 2026, 전 업종). → $32면 구글 ≈ 6클릭, 레딧 ≈ 22클릭(레딧은 하루 최소 $5).
- 가정(설치 25%, Pro 3%)으로 Pro 1건 = 1 ÷ (0.25 × 0.03) ≈ 133클릭 → 구글 ≈ $722, 레딧 ≈ $196. Pro 1건 실수령 ≈ $24라 둘 다 적자. 구글 신규 광고주 크레딧(파트너사 경유)은 최소 구간이 ₩210,000 지출이라 우리 예산으론 못 받음. 구글 광고는 광고주 신원 인증(서류)이 필요하고 카드도 필요 → 계정 개설은 파트너 몫.
- 결정(Claude): 구글 광고는 권하지 않음. 돈 쓰는 테스트를 원하면 레딧 광고 $15(≈₩20,250, 3일 × $5)를 제안하고 파트너 OK + 계정·카드 등록을 기다림. 지출 없음.
- 대신 오늘 한 것: `/alternatives/scribe`, `/alternatives/tango` 게시(각사 가격 페이지 12-21 사본으로 확인: Scribe Basic 가이드 10개까지·PDF/HTML/Markdown 내보내기는 Pro Personal $25/월(연)·$35/월, Tango Free 워크플로 5개·내보내기·캡처 중 blur 없음, Pro $22/월(연)·$30/월). compare 페이지 Scribe 무료 칸 "Yes" → "Up to 10 guides", Tango 출처를 가격 페이지로, 날짜 12-21. 링크 카드 2장 추가, sitemap, 배포 verify 36/36, IndexNow 200, 데스크톱·폰 렌더 검사(넘침 0, 깨진 이미지 0, 콘솔 오류 0). em dash 0. 확인 못 한 경쟁사 기능(Scribe 워터마크, 자동 가림 플랜)은 안 씀.

### D31. D+14 리스팅 점검 (2026-12-30, 매일 점검 회차)
- 숫자: 출시 14일, 스토어 사용자 1·평점 5.0(1개, 글 없음), 버전 0.1.9. 웹 검색으로는 스토어 페이지도 사이트도 안 나옴. 문제는 '보고도 설치 안 함'이 아니라 '아예 못 찾음' → 이번 점검은 찾히는 쪽(이름·요약·설명·검색 결과 그림)에 집중.
- 공식 기준(12-30 확인): 스토어 검색 순서 = 이름·설명 관련성 + 인기·평점(Chrome Web Store 도움말 "Curation and reviews") · 배지는 검색 순위를 올리지 않음(discovery 문서) · 키워드 스팸 금지: 키워드 5번 초과 반복·사이트/브랜드 나열(5개 초과)·출처 없는 후기 금지(Listing requirements, Spam policy FAQ) · 요약 132자, 경쟁사 언급 금지(best-listing) · 작은 프로모션 타일은 검색 결과에도 보임.
- 경쟁 이름(스토어 페이지): Scribe "AI Documentation, SOPs & Screenshots"(사용자 1,000,000) · Tango "Document and Automate Your Processes"(400,000, 예전 이름 "Create how-to guides with screenshots") · Dubble "Free Step-by-Step Guide Creator" · Supademo "AI interactive demos in seconds"(10,000). 가이드 쪽 수요가 데모 쪽보다 훨씬 큼.
- 바꾼 것: 이름 "OwnDemo: Interactive Demos & Step Guides" → **"OwnDemo: Step-by-Step Guides & Interactive Demos"**(48자, 'step guides'는 아무도 안 치는 말) · 요약 → "Record your clicks once and get a step-by-step guide with screenshots and a clickable demo. No sign-up, and nothing is uploaded."(128자, 큰 가이드 도구들이 못 하는 말 두 개: 가입 없음·업로드 없음) · 설명 새로(첫 문단에 쓰임새: how-to·SOP·교육 자료·버그 재현 단계·제품 안내, guide 4·demo 4·record 계열 4번, 브랜드 5개) · 작은 프로모션 타일 "Step-by-step guides and clickable demos from one recording."(전엔 데모만) · 스크린샷 순서는 그대로, 2·5번은 0.2.0 그림(D29). `tools/render_store.py`에 이미지 하나만 다시 그리는 인자 추가.
- **업로드를 한 번으로**: 0.1.10을 건너뛰고 0.2.0을 바로 올림(0.2.0이 0.1.10을 포함). 이름·요약은 매니페스트라 0.2.0 zip에 넣음 → e2e 57/57(보안 20), package BLOCK 0, secret_scan 0. 파트너용 키트 `dist/cws-kit-0.2.0.zip`(zip·설명 txt·스크린샷 5장 순서대로·타일·순서 안내, 대시보드 한 번 10분쯤). 테스트 안내 칸은 심사용 키를 다시 보내지 않고 'Popup' 한 줄만 추가(선택, 486자 ≤ 500).
- 안 한 것: Firefox 포팅은 보류(스토어마다 사람 계정이 필요하고 지금 계정의 업로드도 밀려 있음) · Featured 배지 신청(One Stop Support 양식, 게시자 계정)은 0.2.0 게시 뒤에 파트너에게 제안 · 'Chrome monthly spotlight' 추천은 Featured 배지가 있어야 가능 · 검색 콘솔(owndemo.cloud 도메인 인증, 파트너 구글 계정 + 내가 DNS TXT)은 선택 제안: 구글 색인 요청·실제 검색어 데이터·리스팅 '공식 URL'.
- 다음 가이드(3편): 윈도우 '단계 레코더(Steps Recorder)' 지원 종료(마이크로소프트 지원 페이지: 2024-02 윈도우 11 업데이트부터 종료 배너, 앞으로 윈도우에서 제거 예정) → 웹페이지에서 '재현 단계 기록' 대안 글. 데스크톱 앱은 못 한다는 걸 분명히 쓰고, 쓰기 전에 마이크로소프트 페이지를 다시 확인.
- 기대치(솔직): 이름이 검색어와 맞으면 그 말로 찾는 사람에겐 걸리지만, 사용자 1명이라 인기·평점 점수에서 크게 밀림. 숫자는 바깥 유입(레딧·PH·디렉터리·검색으로 들어오는 가이드)이 있어야 움직임. 지출 ₩0.

### D32. 가이드 3편 + 홈 화면을 새 이름에 맞춤 (2027-01-02, 매일 점검 회차)
- **가이드 3편** https://owndemo.cloud/guides/steps-recorder-alternative — 'A Steps Recorder alternative for problems on web pages'. 마이크로소프트 공식 페이지 둘을 먼저 확인(Support: 2024-02 업데이트부터 배너, 대안은 캡처 도구·게임 바·Clipchamp 전부 영상 / Learn: 2023-11 지원 종료 발표, '앞으로 나올 윈도우에서 제거', 2026-12-14 갱신). '제거된 기능' 목록엔 아직 없음.
- 글의 각도: 마이크로소프트가 권하는 대안은 전부 영상이라 글로 된 단계가 안 나옴 → 웹페이지 문제라면 우리가 그 자리를 채움. 맨 앞에서 '웹페이지만, 데스크톱 앱은 안 됨'을 말하고 데스크톱용 길(아직 남아 있는 psr, Scribe 유료)도 알려 줌. 콘솔·네트워크 기록은 안 한다는 것도 씀.
- 예시는 진짜 녹화: 일부러 버그를 넣은 샘플 쇼핑몰(`test/app/lamp.html`·`cart.html`, 수량을 바꿔도 합계가 그대로)을 `tools/make_bug_guide.py`로 녹화 → 무료판 내보내기 그대로 `/sample-bug-report`에 공개, 그림 2장.
- 같은 검색어로 최근 두 달 사이 경쟁 글이 여럿 나옴(glitter·vidocu·vorec·stepgrab) → 상위 노출은 어렵다고 보고 '웹페이지'로 좁힘. 효과는 검색 콘솔이 있어야 잴 수 있음.
- **홈 화면**: 스토어 이름은 가이드를 앞세우는데(D31) 홈은 아직 '데모'만 말하고 있었음 → 제목·설명·H1('Turn one click-through into a step-by-step guide and a clickable demo.')·링크 카드(og.png)·내보내기 문단·비교표를 가이드+데모로. 데모 아래에 샘플 가이드 링크(전엔 홈에서 가는 길이 없었음), FAQ 'Can I use it to report a bug?' 추가. 저작권 연도 2026–2027.
- D27 ⑤ 끝: Polar 상품 설명에 팝업 줄 추가(파트너 승인 01-01), 결제 페이지에서 확인. 가격·나머지 문구는 그대로. 지출 ₩0.

### D33. 대시보드 '설치 407'은 거의 다 봇 → KPI 기준을 바꿈 (2027-01-02 19:00~, 파트너가 개발자 대시보드 캡처를 보여 주며 "뭐가 이상한데")
- **숫자**(12-02~12-31): 설치 **407** · 제거 0 · 주간 사용자 12-19부터 1, 12-31에 2. 하루 설치는 공개일 12-16부터 15·27·25·26·27·25·22·25·26·28·26·26·24·25·29·31(그래프를 픽셀로 읽음, 합이 407로 맞음) → 첫날부터 평평하고 12-25에도 28건.
- **누구인가**: 루마니아 91%·미국 6%, OS '기타' 95%(≈386건)·ChromeOS ≈15·Windows ≈7. **언어가 기록된 설치는 1건뿐.**
- **우리만의 일이 아님**: 10월 말부터 같은 무늬가 여러 개발자에게 나타남 — 778설치/14사용자(루마니아 92%, support.google.com/chrome/thread/480517418) · 12-18에 공개한 확장의 첫 나흘 15·26·25·25, 루마니아 90%(dev.to/cheoljunkim; 우리 첫 나흘은 15·27·25·26) · 759설치/평균 27사용자(medium.com/@ahmadfiazjan) · 하루 ≈25, 루마니아 68%(chromium-extensions 그룹 8ro8wcI7LdQ). 구글의 공식 설명은 01-02 기준 못 찾음, 원인은 추측뿐(보안 검사 자동화·봇). 불이익을 받았다는 사례도 못 찾음.
- **두 번째 '사용자'도 사람이 아닌 듯**: 사용자 차트를 날 수로 풀면 Windows 13/14(93%)·기타 1/14(7%) → 12-31에 하루 나타난 쪽이 OS '기타'이고, 지역·언어 막대는 13/29(0.448)라 그 하루가 빠져 있음(지역·언어 기록 없음). 실제 브라우저로 보이는 건 **1대**. 한 번뿐이었다면 7일 창에서 빠지는 1-8쯤 표시가 1로 돌아감.
- **내 점검 요청은 원인 아님**: 12-25에도 업데이트 서버에 물었는데 그날 사용자는 0. CRX를 직접 받은 12-16·12-17에도 사용자 0. (CRX를 세 번 받았으니 설치 407 중 최대 3건은 나일 수 있음.)
- **결정**: ① §8의 '설치'는 대시보드 설치 수가 아니라 **실제 브라우저**(OS·언어가 잡힌 주간 사용자, 언어가 기록된 설치)로 셈. 그대로 뒀으면 1-13에 '설치 100 달성'으로 착각했을 것. ② 407은 사이트·글·스토어 어디에도 쓰지 않음. ③ 루마니아를 배포 국가에서 빼지 않음(그러면 멈춘다는 근거가 없고 진짜 사용자만 막음). ④ 우리는 설치·사용자·리뷰를 산 적이 없고 그런 영업 메일은 전부 거절했음 — 정책 문의가 오면 이 기록이 근거. ⑤ 다음에 볼 숫자는 대시보드 '노출수'의 페이지 조회수: 사람이 스토어 페이지를 보기는 하는지. 지출 ₩0.

## 4. 예산 (계산식)
| 항목 | 계산 | 원화 |
|---|---|---|
| 크롬 웹스토어 개발자 등록 (12-12 결제됨) | $5 × ₩1,350 + 해외결제 수수료 약 1% | ≈ ₩6,820 (실제 청구액 미확인) |
| 사이트 호스팅 | Cloudflare 정적 파일(무료·무제한) · Netlify는 리다이렉트만 | ₩0 |
| Polar 가입 | 판매 시에만 수수료 | ₩0 |
| 도메인 owndemo.cloud | 파트너가 예산과 별도로 부담 | ₩0 (예산 외) |
| Cloudflare 메일 수신·Worker·D1 | 무료 플랜 | ₩0 |
| **현재 계획 지출** |  | **≈ ₩6,820** |
| **남는 예산** | ₩50,000 − ₩6,820 | **≈ ₩43,180** |

**판매 1건($29, 미국 외 카드)의 실수령**
- Polar: $29×0.05 + $0.50 + $29×0.015 = $1.45 + $0.50 + $0.435 = **$2.385** → $26.615
- 그 달 정산이 이 1건뿐이면: $2 + $26.615×0.0025 + $0.25 + $26.615×0.01 = **$2.58** → **≈ $24.03 ≈ ₩32,400**
- 한 달 10건이면: $290 − $23.85 = $266.15, 정산비 $2 + $0.67 + $0.25 + $2.66 = $5.58 → **≈ $260.6 ≈ ₩351,800**
- → 첫 판매 1건이면 등록비 $5 회수.

## 5. 현재 상태 (Day 1, 2026-12-13 새벽)
**정기 일정**: 매일 18:30 점검(예약 작업) · 월요일 주간 정리 · 매월 1일 비교 페이지 가격 재확인(각사 공식 가격 페이지) · ~~12-30 D+14 리스팅 점검~~ ✅ D31 · ~~0.2.0 업로드~~ ✅ 12-31 게시, 사이트 문구 반영 · 커뮤니티 글(레딧·긱뉴스)은 파트너가 올림(LAUNCH_KIT 12-30 초안) · 2027-12-01 전 security.txt 갱신
- [x] 확장 v0.1.0 완성 — 녹화(클릭·입력·선택·페이지 이동), 편집기(문구·설명·핫스팟·blur·순서·삭제), 내보내기(인터랙티브 HTML / 가이드 HTML / PDF / Markdown zip / 클립보드), Pro 잠금(Polar 라이선스 키)
- [x] 자동 E2E 테스트 (`tools/e2e.py`): 실제 크롬에 설치 → 10단계 녹화 → 내보내기 → 11개 검사 전부 통과
- [x] 랜딩페이지·개인정보처리방침·약관·공개 빌드로그 배포 (getowndemo.netlify.app → owndemo.cloud). 홈 데모는 OwnDemo로 직접 녹화
- [x] 스토어 이미지 7장 + 리스팅 문구 (`docs/STORE_LISTING.md`)
- [x] GitHub 저장소 연결 (`leedongg2/owndemo`, 공개)
- [x] Polar 온보딩 2단계 완료 · 상품/라이선스 키/결제 링크 생성 · 조직 ID를 `config.js`에 반영 (E2E 11개 다시 통과)
- [x] 지원 메일함 Worker + D1 배포 (도메인 연결만 남음)
- [x] owndemo.cloud 구매(파트너, 가비아) · Cloudflare 영역 생성 · 라우팅 규칙·DMARC·사이트 Worker(owndemo-site) 미리 설정 · 사이트·확장·문서 주소를 owndemo.cloud로 교체
- [x] 네임서버 변경(파트너, 2026-12-12 16:04 UTC 등록처 반영 확인) · [ ] Cloudflare 영역 활성화 대기 → 메일 라우팅 켜기 · 발신 도메인 등록 · 수신·발신 실제 테스트
- [x] 사이트 재배포 (지원 주소·canonical·Day 1 로그)
- [x] Polar 정산 계좌 연결 · 본인확인 완료 (파트너)
- [x] 영역 활성화(2026-12-12 16:12 UTC) → 메일 라우팅 켬(MX·SPF·DKIM) · 발신 도메인 등록(cf-bounce) · 사이트 https://owndemo.cloud 200 확인 · www → 맨 도메인 301
- [x] 메일함 첫 실메일 = Polar 지원 이메일 인증 코드 (Worker 파싱 정상) → 코드 입력해서 **support@owndemo.cloud 인증 완료**
- [x] Polar 웹사이트를 https://owndemo.cloud 로 변경 + 도메인 TXT 인증(_polar-challenge, **지우지 말 것** — 심사 중 재확인)
- [x] **Polar 심사 제출 → 자동 심사 승인** (파트너 승인 01:09 KST, 제출·승인 16:18 UTC 무렵). 문서상 승인 뒤에도 사람이 다시 검토함
- [x] **발신 막힘 해결** (12-13 11시): Resend 무료 플랜으로 전환 — D14. 실제 발송 시험에서 dmarc=pass(owndemo.cloud).
- [x] v0.1.1 릴리스 zip 준비 (도메인·지원 메일·Polar 조직 ID 반영, E2E 11개 통과, package.py 경고 0) — 크롬 웹스토어 개발자 계정 승인되면 제출
- [x] 크롬 웹스토어 개발자 등록 신청 (파트너, 2026-12-12 밤 · 등록비 $5는 계획대로 예산에서 차감 ≈₩6,820 추정) · [ ] 개발자 계정 검토 대기 → v0.1.1 → Polar 승인 확인 → 스토어 제출 → 심사(보통 며칠, 최대 몇 주)
- [x] (12-13 새벽) 고해상도(DPR 2) E2E 11개 통과 — 핫스팟·blur 위치를 비율로 저장해서 정확, 10단계 데모 433KB(WebP, 가로 1920 제한). `OD_DPR=2 python3 tools/e2e.py`
- [x] 테스트 앱 favicon 404(콘솔 에러) 제거 → E2E "no console errors"
- [x] **스토어 스크린샷 2·4번에 옛 주소(getowndemo.netlify.app) 남아 있던 것 발견** → make_assets·render_store 다시 실행, 사이트 데모(버전 표기 0.1.1) 재배포
- [x] 리스팅 v0.1.1 정리(데이터 신고 4개·앱 내 구매·테스트 안내 문구) · 제출 킷 · 파트너용 제출 가이드 · 출시 홍보 문서
- [x] 마케팅 계획 v1 (`docs/MARKETING_PLAN.md`) · robots.txt · sitemap.xml · IndexNow 키 파일 + 7개 주소 알림(Bing 엔드포인트 202, 참여 검색엔진끼리 공유) · 비교 페이지 `/compare` (Scribe·Tango·Supademo·Arcade, 각사 공식 페이지 가격, 출처 링크)
- [x] (12-13 02:2x) 사이트 정식 톤 정리 · 빌드 로그 내부화(`docs/BUILD_LOG.md`) · /log 301 · 확장 v0.1.3 — D11
- [x] (02:3x) Lighthouse 점검·표 머리글 수정 · 평가 요청 v0.1.4 · 출시 스위치 — D12
- [x] (12-19 18:30) 매일 점검: 새 메일 1(id 7, 가짜 활성 사용자 판매 → spam) · 스토어 0.1.9 그대로(0.1.10 아직) · 사용자 수 표시 없음 · 평점 0 · 사이트 verify 27/27(대안 페이지 배포 뒤) — D25
- [x] (12-19 19:20) 노트북 크롬 정리 D26: GitHub 소개·보안 설정, AlternativeTo 계정(인증 대기), PH는 파트너가 계정 준비
- [x] (12-19 19:40) AlternativeTo 등록 제출(무료 대기열, 대안 3개 연결) · 0.1.10 업로드는 파트너가 직접(크롬이 웹스토어 조작 차단)
- [x] (12-19 20:05) 0.2.0 Pro 팝업 꾸미기 완성(e2e 57/57 ×2) — D27 출시 순서대로 진행
- [x] (12-20 12:30) 홍보 이미지 세트 D29: SNS 캐러셀 6·정사각 1·링크 카드 5(배포, verify 32/32)·0.2.0용 6(게시 뒤에 씀) · Canva 업로드 9장(폴더 이동은 Canva가 거부)
- [x] (12-20 18:30) 매일 점검: 새 메일 0(전체 7) · 스토어 0.1.9 그대로(업데이트 서버도 0_1_9, 0.1.10 아직) · 사용자 수 표시 없음 · 평점 0 · 사이트 verify 32/32(링크 카드 5장 추가로 27→32)
- [x] (12-21 18:30) 매일 점검: 새 메일 0(전체 7) · 스토어 0.1.9 그대로(업데이트 서버 0.1.9) · **처음으로 사용자 1 · 평점 5.0(1개, 글 없음)** 표시 — 누가 남겼는지 모름(우리는 아무에게도 요청 안 함; 개발자 쪽 사람이 남긴 거면 스토어 스팸 정책 '순위 조작 금지'에 걸릴 수 있어서 파트너에게 그 경우만 지우자고 알림) · verify 32/32 · BUILD_LOG 1주차 숫자 정리
- [x] (12-22 01:00) 홍보 D30: 광고는 숫자로 비추(구글 ≈6클릭/레딧 ≈22클릭) → 레딧 $15 테스트는 파트너 OK 대기 · Scribe·Tango 대안 페이지 게시(verify 36/36, IndexNow 200)
- [x] (12-22 18:30) 매일 점검: 새 메일 1(id 8, 12-18 '확장 노출 늘려주겠다' 영업 메일의 후속, gmail dmarc=pass지만 영업이라 spam·답장 없음, 텔레그램 링크 안 엶) · 스토어 0.1.9 그대로 · 사용자 1 · 평점 5.0(1개) 그대로 · verify 36/36 · 레딧 광고 $15 답 아직
- [x] (12-23 18:30) 매일 점검: 새 메일 0(전체 8) · 스토어 0.1.9 그대로(업데이트 서버도 0.1.9) · 사용자 1 · 평점 5.0(1개) 그대로 · verify 36/36 · 레딧 광고 $15 답 아직
- [x] (12-24 18:30) 매일 점검: 새 메일 0(전체 8) · 업데이트 서버 0.1.9 그대로 · 스토어 페이지는 오늘 못 읽음(WebFetch가 출처 확인을 요구했는데 검색 결과에 우리 페이지가 안 나옴: 상품명·아이템 ID로 검색해도 없음, 검색 노출 아직) · verify 36/36 · 레딧 광고 $15 답 아직
- [x] (12-25 18:30) 매일 점검: 새 메일 0(전체 8) · 업데이트 서버 0.1.9 그대로 · 스토어 페이지는 오늘도 못 읽음(검색 결과에 우리 페이지 없음) · verify 36/36 · 레딧 광고 $15 답 아직
- [x] (12-26 18:30) 매일 점검: 새 메일 0(전체 8) · 업데이트 서버 0.1.9 그대로 · 스토어 페이지는 오늘도 못 읽음(검색 결과에 우리 페이지 없음) · verify 36/36 · 레딧 광고 $15 답 아직
- [x] (12-27 18:30) 매일 점검: 새 메일 1(id 9, 'AI 검색에 노출되게 해주겠다'는 GEO 마케팅 영업, dmarc=pass지만 영업이라 spam·답장 없음, 링크 안 엶) · 업데이트 서버 0.1.9 그대로 · 스토어 페이지는 오늘도 못 읽음(검색 결과에 우리 페이지 없음) · verify 36/36 · 레딧 광고 $15 답 아직
- [x] (12-28 18:30) 매일 점검 + 2주차 정리: 새 메일 0(전체 9) · **스토어 페이지 다시 읽힘**: 0.1.9(12-16 업데이트) · 사용자 1 · 평점 5.0(1개) 그대로, 업데이트 서버도 0.1.9 · verify 36/36 · 파트너 크롬 연결 없음 → Polar 매출은 이번 주 확인 못 함(마지막 확인 12-19, 고객 메일 0) · 검색엔진: 사이트·스토어 페이지·AlternativeTo 등록 모두 검색 결과에 아직 없음 · GitHub 별 0 · BUILD_LOG 2주차 숫자 정리(이 속도면 1-13 4주 점검에서 '설치 30 미만 → 리스팅·포지셔닝 수정' 조건에 걸림 → 12-30 리스팅 점검부터) · 레딧 광고 $15 답 아직
- [x] (12-29 18:30) 매일 점검: 새 메일 0(전체 9) · 스토어 0.1.9(12-16 업데이트) · 사용자 1 · 평점 5.0(1개, 글 리뷰 없음) 그대로, 업데이트 서버도 0.1.9 · verify 36/36 · 내일(12-30) D+14 리스팅 점검 · 레딧 광고 $15 답 아직
- [x] (12-30 18:30) 매일 점검 + **D+14 리스팅 점검(D31)**: 새 메일 0(전체 9) · 업데이트 서버 0.1.9 그대로 · 스토어 페이지는 오늘 못 읽음(읽기 권한 요청에 답이 없었음, 어제 기준 사용자 1·평점 5.0) · verify 36/36 · 이름·요약·설명·작은 타일 새로 → 0.1.10 건너뛰고 **0.2.0 하나로 업로드**(e2e 57/57, BLOCK 0, secret_scan 0, 키트 `dist/cws-kit-0.2.0.zip` 파트너에게 보냄) · Firefox 보류 · 3편 가이드는 윈도우 단계 레코더 대안 · 레딧 광고 $15 답 아직
- [x] (12-30 19:30) 파트너: 키트 'ㅇ' + "커뮤니티에 올릴 거 필요하면 내가 해줄게" → r/SideProject(영어)·GeekNews Show GN(한국어) 초안을 새 포지셔닝으로 전달(LAUNCH_KIT), 0.2.0 게시 뒤 권장. 확인한 규칙: r/SideProject 출시 글 OK·카르마 0 계정은 스팸 필터, GeekNews 새 계정 1주일 글쓰기 제한 · r/webdev·r/SaaS·r/InternetIsBeautiful은 규칙상 안 씀
- [x] (12-31 18:30) 매일 점검: **0.2.0 게시됨**(업데이트 서버가 0.2.0 배포, 받은 CRX 파일 25개 중 24개가 우리 빌드와 바이트 단위로 같고 manifest.json은 스토어가 넣는 update_url만 다름 → 새 이름·요약 포함) · 스토어 페이지는 오늘도 못 읽음(읽기 권한 요청에 답 없음 → 새 설명·스크린샷·타일은 다음에 확인) · 새 메일 0(전체 9) · D27 ④ 사이트 문구 + 가이드 2 중괄호 문장 → 배포 · verify 36/36 · IndexNow 200 · 레딧 광고 $15 답 아직
- [x] (01-01 18:30) 매일 점검 + 월초 가격 재확인: 새 메일 0(전체 9) · **스토어 페이지 읽힘**: 새 이름 'OwnDemo: Step-by-Step Guides & Interactive Demos' · 0.2.0(12-31 업데이트) · 사용자 1 · 평점 5.0(1개) · 새 설명('OwnDemo records what you click in Chrome…', Pro 팝업 문단) 반영 확인(스크린샷·타일은 글로는 확인 불가) · 가격(각 회사 가격 페이지): Scribe Pro Personal $25 연/$35 월·Basic 10개, Tango Pro(1–2명) $22/$30·무료 5개, Supademo Scale $38/$50·Business $199/$249(오프라인·HTML 데모는 Business부터), Arcade Growth $42.50/$50·무료 게시 1개 → 전부 그대로, 비교·대안 5쪽은 확인 날짜만 2027-01-01로, sitemap lastmod 갱신 → 배포·verify 36/36·IndexNow 200 · 레딧 광고 $15·Polar 한 줄 답 아직
- [x] (01-01 18:35) 파트너 "Polar 그거 해" → D27 ⑤ 승인(01-02에 넣음). 공개 결제 페이지에서 지금 설명을 읽어 넣을 줄을 정함, 크롬 연결 대기 · 참고: 커넥터 레지스트리에 Product Hunt가 새로 보임('자기 출시 만들기·관리' 지원이라고 적혀 있음, 확인 전) → PH 이야기할 때 크롬 로그인 대신 쓸 수 있는지 먼저 확인
- [x] (01-02 18:30) 매일 점검 + **가이드 3편·홈 새 문구(D32)**: 새 메일 0(전체 9) · 스토어 0.2.0 · **사용자 1 → 2**(12-21 뒤 첫 증가, 누군지는 모름) · 평점 5.0(1개, 글 없음) · 파트너 크롬 연결됨 → Polar 매출 $0(보이는 주문 1건은 우리 $0 테스트), 상품 설명에 팝업 줄 추가·결제 페이지 확인 · AlternativeTo는 아직 비공개(12-19 제출, 무료 대기열) · 사이트 36 → 41파일, 배포·verify 41/41·IndexNow 200 · 레딧 광고 $15 답 아직
- [x] (01-02 19:20) **사용자 수 읽는 법**: 스토어 페이지 숫자 = 최근 7일 안에 업데이트를 확인한 크롬 설치 수(크롬 팀 답변, chromium-extensions 그룹), 사람이 아니라 브라우저 수. 매일 점검의 업데이트 서버 요청은 여기 안 잡힘(12-25에 물었지만 그날 사용자 0). 대시보드 '설치 수' 407은 거의 봇(D33). 01-10까지는 스토어 페이지로만 버전을 확인하고, 표시가 1-8쯤 1로 돌아가는지 봄. 대시보드(분석)는 파트너만 열 수 있음
- [ ] (12-18 19:10) 홍보 D24: Reddit 초안 전달(파트너가 올림) · PH·AlternativeTo는 파트너 로그인 대기 → 등록은 Claude가 파트너 크롬으로(제출 직전 OK)
- [x] (12-18 18:30) 매일 점검: 새 메일 2(id 5·6, 둘 다 "설치·리뷰·노출 늘려 드림" 영업 → spam, 답장 안 함, 링크 안 엶; SUPPORT_PLAYBOOK에 영업 메일 행 추가) · 스토어 0.1.9 그대로(0.1.10 아직 안 올라옴) · 사용자 수 표시 없음 · 평점 0 · 사이트 verify 25/25
- [x] (12-17 18:30) 매일 점검: 새 메일 0(전체 4) · 스토어 **0.1.9 게시**(Updated Dec 16, 사용자 수 표시 없음, 평점 0) · 스토어 CRX = 우리 0.1.9 zip(manifest의 update_url·서명 파일만 다름) · 사이트 verify 25/25 · 0.1.10 체크리스트 다시(e2e DPR2 46/46, BLOCK 0, secret_scan 0) → 파트너에게 zip·업로드 요청. 0.1.9 심사: 12-17 02:17 제출 → 18:30 이전 게시(16시간 이내, 첫 심사 약 25시간보다 빠름)
- [x] (12-17 16:30) 자율 운영 2회차: **v0.1.10 준비**(웹 컴포넌트 안 클릭·입력·선택 기록, 가림·blur도 shadow root까지, Markdown 중괄호 이스케이프 · e2e 46/46) — 0.1.9 게시 뒤 업로드 · 가이드 2편 `/guides/markdown-guide-with-screenshots` 게시 — D23
- [x] (12-17 02:17) 파트너가 **0.1.9 업로드·검토 제출**(자동 게시) → 심사 대기. 첫 심사는 제출→게시 확인까지 약 25시간이었음. 매일 18:30 점검에서 스토어 버전이 0.1.9로 바뀌는지 확인 — D22
- [x] (12-16 21:45) 자율 운영 1회차: 매일 18:30 점검 예약 · 스토어 CRX = 업로드와 동일 확인 · 실사이트 녹화로 버그 5건 → **v0.1.9 (e2e 39/39) 업로드 대기(파트너)** · 마케팅 v2 · 가이드 `/guides/demo-on-github-pages` 게시 — D22
- [x] (12-16 18:30) 🚀 **웹스토어 게시 → 출시**: 사이트 버튼 전환(스토어·Polar 결제), verify 23/23, IndexNow 200, README 설치 링크 — D21 · 스토어 https://chromewebstore.google.com/detail/owndemo-interactive-demos/djalobiififniaeidnlkclmknmenacmi
- [x] (12-15 17:14) **웹스토어 제출 완료 → 심사 중** · 연락처 이메일 인증 · 항목 ID `djalobiififniaeidnlkclmknmenacmi` · 여백 넣은 스토어 아이콘 · AI 티 없는 설명 · 테스트 안내 500자 이내 · 게시 감지는 매일 18:30 점검 — D20
- [x] (12-15 16:39) **웹스토어 개발자 계정 승인** (파트너 보고, 신청 후 약 2.5일) → 제출 직전 점검: 심사용 키 Polar 실서버 12/12 PASS(쓴 활성화 반납) · Polar 결제 페이지 `payment_ready: true`, OwnDemo Pro $29 표시 · 심사 안내문에 적힌 버튼·메뉴 이름이 0.1.8 UI와 전부 일치 · 공식 문서 재확인: 새 게시자 기본 슬롯 2개(2026-08-20부터), 업로드 때 자동 설치 테스트, Test instructions는 선택 항목, 심사는 대개 며칠·길면 몇 주 · 메일함 새 메일 0 · [ ] 파트너 제출(대시보드 클릭, `cws-kit-0.1.8.zip`) → 심사 → 승인되면 `go_live.py`
- [x] (12-14 16시) **'AI 티' 걷어내기 → 새 브랜드 · v0.1.8** — 주홍·종이색·세리프 제목, 실제 화면 위주 사이트, em dash·슬로건 제거, 이미지·영상 전부 다시, 배포·verify 통과, **`cws-kit-0.1.8.zip`이 최신** — D19
- [x] (12-14 15시) 홍보 영상(18초 MP4)·README GIF — 실제 화면으로, `tools/make_video.py` — D18
- [x] (12-14 02시) **v0.1.7** — 리치 텍스트 편집기·채팅 칸 입력 기록, 편집기 내용이 제목에 새던 것·다른 탭 캡처 차단, e2e 34/34, `cws-kit-0.1.7.zip`(→ D19에서 0.1.8로 대체) — D17
- [x] (14시) 파트너 할 일 재점검: 웹스토어는 구글 계정 2단계 인증이 **필수** → 제출 가이드 0번 단계, Resend MFA 추가, 비공개 취약점 신고는 뺌 — D16
- [x] (13시) 구매심리학 논문 4편 → 확장 안 결제 버튼에 가격·환불 보장 표시, **v0.1.6** / `cws-kit-0.1.6.zip`(→ D17에서 0.1.7로 대체) — D15
- [x] (11시) **고객 답장 메일 가능** — Resend 연결·도메인 인증·실발송 시험 통과(dmarc=pass), 개인정보처리방침 반영 — D14
- [x] (06시) Polar 재무 페이지 확인: **계정 승인 완료 · 정산 계좌 연결 · 본인인증 완료**(=출시 체크리스트 5번 충족). 라이선스 혜택의 '고객이 활성화 관리' 켜짐 확인. 0.1.5 고해상도(DPR 2) E2E 28/28. 고객지원 매뉴얼 `docs/SUPPORT_PLAYBOOK.md`(받은편지함 루틴·환불·키 분실·기기 한도·인보이스 답장 템플릿, Polar 문서로 사실 확인). FAQ에 고객 포털 주소(polar.sh/owndemo/portal)와 '인보이스 되나요?' 추가·배포. 메일 발송: 이 Cloudflare 계정은 Workers Free라 인증된 주소로만 발송 가능(공식 요금 문서). 커넥터로 보이는 계정은 이것 하나뿐이라, 파트너가 말한 Workers Paid는 다른 계정에 있는 것으로 보임.
- [x] (03시) **보안 점검** — 내보내기 주소 토큰 누출·Markdown 주입 수정, 데모 CSP·샌드박스 임베드, 콘텐츠 스크립트 권한 축소, 사이트 보안 헤더·security.txt, 메일 주소 제한·인증 결과 저장, TLS 1.2·DMARC reject → 확장 **v0.1.5**, 제출 킷 `cws-kit-0.1.5.zip`(0.1.4 대체) — D13
- [ ] GitHub 저장소 설명·토픽 변경 — 이 작업 환경의 프록시가 저장소 설정 쓰기를 막음 → 파트너 선택 작업
- [x] **$0 테스트 주문** 완료 → 실제 키로 활성화 검증 12/12 PASS, 심사용 키 확보(활성화 0/3) — D10
- [x] **사이트 Netlify → Cloudflare 이전**(정적 파일 Worker, www 301, https 강제, 404 페이지, Netlify는 301만) — D10
- [x] v0.1.2: 설정 화면 키 예시를 OWNDEMO- 형식으로, 키 위치 안내, 개인정보 링크 새 주소
- [ ] 출시 후: 매일 출근 예약 작업, 주 1회 채팅 보고

## 6. 파트너가 해줄 것 (총 20~30분)
1. ~~GitHub 저장소~~ ✅ 완료
2. ~~크롬 웹스토어 개발자 등록 ($5)~~ ✅ **12-15 16:39 승인** — 판매하니까 "Trader"로 선언. **승인되면 제출은 파트너가 클릭**(Chrome이 확장의 웹스토어 접근을 막아서 내가 못 함) → `docs/CWS_SUBMIT.md` + 킷, 약 15분. **제출 전 필수: 그 구글 계정의 2단계 인증**(공식 정책, 없으면 게시가 막힘 — D16) ✅ 12-14 02시 파트너 완료
3. **Polar 가입 + 심사 체크리스트** — 조직 이름 OwnDemo. 심사 제출(Finance → Account) 전에 7개 필요: 상품 · 결제 링크 · **소유자 본인확인(신분증+셀카, 소유자만 가능)** · 정산 계좌 · 상품 설명 · 열리는 웹사이트 · **코드로 인증한 지원 이메일**. 조직 소유자 = 가입한 계정이고, 소유권 이전은 Polar 고객지원을 거쳐야 함 → **처음부터 성인 명의 계정으로 가입**. 상품·라이선스 키·결제 링크는 내가 설정 (Polar 안내대로 토큰은 채팅에 붙여넣지 않음 → 파트너 크롬에서 직접 하거나 단계 안내)
4. ~~지원용 이메일~~ → D7·D8로 해결 (owndemo.cloud 구매만 남음)
5. ~~Polar 본인확인 + 정산 계좌~~ ✅ 완료
6. ~~Workers Paid 확인~~ → 필요 없어짐 (Resend로 해결, D14)
7. ~~$0 테스트 주문 승인~~ ✅ 완료 — 심사용 키는 채팅으로 전달
8. (선택) GitHub 저장소 About(톱니바퀴): 설명·웹사이트 https://owndemo.cloud·토픽 — 문구는 `docs/LAUNCH_KIT.md` 참고
9. (선택, 보안) **Resend**·Polar 로그인 메일·가비아 계정 2단계 인증 · (나중에) DNSSEC용 DS 레코드 가비아 등록 — D13·D16 (구글은 2번으로 옮김, GitHub 비공개 취약점 신고는 안 함). **12-13 14:48 파트너: GitHub·Cloudflare는 이미 OTP 켜져 있음** · 구글 ✅(12-14 02시) · Resend·Polar 로그인 메일·가비아는 파트너가 걸겠다고 함(완료 보고 전)
10. ~~**0.2.0 업로드 — 대시보드 한 번, 10분쯤** (12-30, D31)~~ ✅ 12-31 게시 확인: `dist/cws-kit-0.2.0.zip` 안 '업데이트 순서.md'대로. 새 패키지 · 설명 붙여넣기 · 스크린샷 5장 · 작은 타일 · 검토 제출
11. (선택) 구글 검색 콘솔에 owndemo.cloud 등록(도메인 인증 TXT는 Claude가 Cloudflare에 넣음) → 구글 색인 요청·검색어 데이터·리스팅 '공식 URL' — D31

## 7. 마케팅 계획
→ **자세한 계획은 `docs/MARKETING_PLAN.md`** (12-13 v1: 깔때기 가정·채널 우선순위·일정·측정·현실성 등급). 아래는 원래 메모.
1. **스토어 검색(ASO)**: 제목·요약에 "interactive demo", "step-by-step guide" 키워드, 스크린샷 5장, 리뷰 확보
2. **이야기로 띄우기**: "AI에게 $36 주고 혼자 사업 시켜봤다" — 공개 빌드로그가 재료. r/ClaudeAI, Show HN, GeekNews 등은 **사람 계정이 필요** → 게시 여부·계정은 파트너 선택. HN은 AI 글 금지라 사실 정리표만 제공, 다른 곳도 각 규칙 확인 후 (D9, `docs/LAUNCH_KIT.md`)
3. **SEO 페이지**: "interactive demo without subscription", "self-hosted product demo", "Arcade alternative one-time" 류 비교·가이드 글 (정확한 정보만)
4. **채널 확장(무료)**: Edge 애드온 스토어·Firefox AMO에 같은 코드로 등록
5. **홍보물**: 스토어 이미지 7장·og.png(12-13) + 영상·GIF(12-14, D18) 준비 완료, 12-14 16시 새 브랜드로 전부 다시 만듦(D19) — 커뮤니티 글을 올리게 되면 바로 첨부

## 8. KPI & 피벗 조건
- 출시 후 4주: 설치 100 / 유료 3건 목표
- **'설치'는 실제 브라우저만 셈**(2027-01-02, D33): OS·언어가 잡힌 주간 사용자와 언어가 기록된 설치. 대시보드의 '설치 수'는 거의 봇이라 쓰지 않음. 01-02 기준 실제 1 / 유료 0
- 4주 설치 < 30 → 리스팅·포지셔닝 수정, 8주 유료 0 → 아이템 재검토 (같은 계정으로 두 번째 확장 실험)

## 9. 현실성 등급 (솔직)
- 출시까지 갈 확률: **A** (남은 건 계정·심사)
- 첫 달 매출 > $0: **C+** — 시장이 포화라 유통이 관건. 이야기 게시가 되면 B로
- 실험 가치: **A**

## 10. 기술 메모
- 구조: `ext/` 확장 원본 · `site/` 랜딩 · `store/` 스토어 이미지 · `tools/e2e.py` 전체 테스트 · `tools/make_assets.py` 홈 데모·스크린샷 생성 · `tools/render_store.py` 스토어 이미지 · `tools/package.py` 업로드 zip
- 테스트: `python3 tools/e2e.py` (Chrome for Testing + Playwright, headless=new)
- 출시 전 필수: `config.js`의 `POLAR_ORG_ID`·`SUPPORT_EMAIL`, 버전 올리기, `python3 tools/package.py` (BLOCK 0개)
- 알려진 한계: iframe 내부 클릭 미수집, 브라우저 내장 페이지 녹화 불가 (contenteditable 입력은 0.1.7부터 기록 — D17)
- ~~Netlify 무료 플랜 배지~~ → 12-13 Cloudflare 정적 파일로 이전해서 해결 (D10)
- Polar 심사(polar.sh/docs/merchant-of-record/review-checklist): 자동 심사 1~2분 → 승인돼도 사람 검토가 뒤따르고 그동안 정산은 보류. 웹사이트는 https·5초 안에 열려야 하고 "coming soon"이면 안 됨. 결제 링크는 성공 URL이 있거나 상품마다 Polar가 전달하는 혜택(라이선스 키)이 있어야 함. 고객 지원은 우리 몫이고, Polar가 지원 스레드에 넣으면 48시간 안에 답해야 함
