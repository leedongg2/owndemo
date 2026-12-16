# 크롬 웹스토어 제출 — 파트너용 클릭 가이드

Chrome은 모든 확장 프로그램이 웹스토어 페이지를 건드리지 못하게 막아 둬서(Claude in Chrome도 스크린샷조차 못 찍음), 대시보드 클릭은 사람이 해야 한다. 붙여 넣을 문구는 전부 `docs/STORE_LISTING.md`에 있다. 15분 정도 걸린다.

## 업데이트 올리기 (출시 뒤, 2분)

1. Claude가 보낸 `owndemo-<버전>.zip`을 받는다 (**풀지 않음**).
2. 개발자 대시보드 → OwnDemo → 왼쪽 **패키지** → **새 패키지 업로드** → zip 선택. 자동 설치 테스트가 돈다.
3. 오른쪽 위 **제출하여 검토받기** → "자동 게시" 체크 그대로 → 제출. 스토어 등록정보·개인정보 탭은 바뀐 게 없으면 손대지 않는다.

---

## 첫 제출 (2026-12-15에 끝남, 기록용)

**준비물:** Claude가 채팅으로 보내는 `cws-kit-0.1.8.zip`. 압축을 풀면 안에 이렇게 들어 있다.

| 파일 | 쓰는 곳 |
|---|---|
| `owndemo-0.1.8.zip` | 패키지 업로드 (이 zip은 **풀지 말고** 그대로 올림) |
| `store-icon-128.png` | 스토어 아이콘 (그림 96px + 투명 여백 16px, 공식 이미지 가이드대로) |
| `screenshot-1.png` ~ `screenshot-5.png` | 스크린샷 (번호 순서대로) |
| `promo-small-440x280.png` | 작은 프로모션 타일 |
| `promo-marquee-1400x560.png` | 마키 프로모션 타일 |
| `STORE_LISTING.md` | 복붙할 문구 전부 |

## 순서

0. **먼저: 개발자 계정으로 쓰는 구글 계정에 2단계 인증 (필수)** — 웹스토어 정책상 2단계 인증이 꺼진 개발자 계정은 게시·업데이트가 막힌다([공식 정책](https://developer.chrome.com/docs/webstore/program-policies/two-step-verification)). 구글 계정 → 보안 → 2단계 인증. 이미 켜져 있으면 통과. 인증 요청은 그 계정에 등록된 휴대폰으로 가니, 제출할 때 그 폰이 옆에 있으면 편하다.
1. **https://chrome.google.com/webstore/devconsole** 접속 → 개발자 계정 승인이 끝났는지 확인.
2. **계정(Account)** 설정
   - 게시자 이름: `OwnDemo`
   - 연락처 이메일: `support@owndemo.cloud` → 확인 메일은 Claude가 받은편지함에서 꺼내 줌
   - 판매자(Trader) 선언: Pro를 팔기 때문에 **Trader**. 여기에 넣는 이름·주소·전화번호·이메일은 EU 사용자에게 **리스팅 맨 아래에 공개**된다(전화번호는 문자 인증). 어떤 정보를 쓸지는 파트너가 정할 것.
3. **새 항목 추가(Add new item)** → `owndemo-0.1.8.zip` 업로드. 올리면 설치 테스트가 자동으로 돈다(2026-08 도입). 실패 메시지가 뜨면 그 문구 그대로 Claude에게.
4. **스토어 등록정보(Store listing)** 탭
   - 이름·요약: zip에서 자동으로 채워짐
   - 설명(Description): STORE_LISTING.md의 Description 코드 블록 통째로
   - 카테고리: Productivity → **Workflow & Planning** / 언어: **English**
   - 그래픽: 아이콘, 스크린샷 5장, 작은 타일, 마키
   - 공식 URL: 없음 / 홈페이지 URL: `https://owndemo.cloud` / 지원 URL: `https://owndemo.cloud/#faq` / 성인 콘텐츠: 끔
5. **개인정보 보호(Privacy practices)** 탭
   - 단일 목적(Single purpose): 코드 블록 복붙
   - 권한 사유 6칸: 표대로 복붙
   - 원격 코드: **No**
   - 데이터 사용: **인증 정보 · 웹 기록 · 사용자 활동 · 웹사이트 콘텐츠** 4개만 체크, 아래 확인(Certify) 3개 전부 체크
   - 개인정보처리방침 URL: `https://owndemo.cloud/privacy`
6. **배포(Distribution)** 탭: **앱 내 구매 포함(Contains in-app purchases)** · 공개(Public) · 모든 지역
7. **테스트 안내(Test instructions)** 탭: STORE_LISTING.md의 문구를 '추가 안내' 칸에 복붙 (`<REVIEWER_KEY>` 자리에 Claude가 준 심사용 키, 이 칸은 **최대 500자**). 사용자 이름·비밀번호 칸은 비워 둠.
8. **검토 제출(Submit for review)** → "검토 통과 후 자동 게시" 체크 유지 (그래야 승인 뒤에 다시 누를 필요가 없음).

## 제출한 뒤

- 결과는 개발자 계정 이메일로 온다. 반려되면 메일 내용 그대로 Claude에게 전달.
- 승인되면 스토어 주소를 Claude에게 알려 주기 → 사이트 버튼(무료 → 스토어, Pro → 결제)을 Claude가 바꾼다.
- 다음 버전부터는 패키지(Package) 탭에서 새 zip만 올리면 된다.
