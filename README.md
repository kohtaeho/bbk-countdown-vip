# 2026 BILLBOARD KOREA NIGHT : COUNTDOWN — 웹 초대장

`celetrip.io/invitation/...` 스타일의 **모바일 우선 웹 초대장**입니다.
빌드 도구 없이 정적 파일만으로 동작하고, GitHub Pages(또는 회사 웹서버·Vercel·Netlify)에 그대로 올리면 됩니다.

- 행사: **2026 BILLBOARD KOREA NIGHT : COUNTDOWN**
- 일시: `2026. 12. 31 (THU) 19:00 — 2027. 01. 01 03:00`
- 장소: **DDP 아트홀 1관** (동대문디자인플라자), 서울특별시 중구 을지로 281
- 구성: 포스터 히어로 → 초대의 글 → 라인업 8팀 → 오시는 길 → 하단 고정 **참석 신청(RSVP)** 시트 → 푸터

## 폴더

| 파일 | 설명 |
| --- | --- |
| `index.html` | 페이지 본문 (히어로·초대 글·라인업·오시는 길·푸터·RSVP 시트) |
| `styles.css` | 다크 + 네온민트 테마, 모바일 우선(360~480px), 데스크톱은 480px 컬럼 중앙 정렬 |
| `app.js` | 카운트다운, 스크롤 리빌, RSVP 시트 열기/닫기, 4항목 검증, `submitRsvp()` 전송 |
| `config.js` | **설정 파일** — 행사 시작 시각, RSVP 전송 주소(`formEndpoint`), 전송 방식(`formMode`) |
| `assets/poster.jpg` | 공식 포스터 키비주얼 1200×1500 (원본 `console/poster_full.jpg` 2880×3600에서 축소) |
| `assets/og.jpg` | 카톡·문자 링크 미리보기 카드 1200×630 |
| `robots.txt`, `.nojekyll` | 검색엔진 수집 차단(초청 전용) + GitHub Pages 정적 서빙 |
| `tools/build_assets.py` | 포스터·OG 이미지 다시 만들기 (Pillow) |
| `tools/verify.py` | 정적 검사: 파일 경로·중복 id·JS 문법·필수 문구·라인업 표기 |
| `tools/shoot.py` | 실제 브라우저로 390/360/1280px 렌더 + RSVP 각 상태 스크린샷 (`tools/shots/`) |
| `tools/test_submit.py` | 로컬 스텁 서버로 RSVP 전송 성공·실패·미설정(미리보기) 3가지 경로 검증 |
| `tools/deploy_pages.sh` | GitHub Pages 배포 원클릭 (`tools/deploy_pages.sh <owner>/<repo> [public\|private]`) |
| `COUNTDOWN_웹초대장_배포용.zip` | GitHub 웹 업로드용 묶음 (사이트 파일만, 490KB) |

## 로컬에서 보기

```bash
cd work/invite/web
python3 -m http.server 8000      # → http://localhost:8000
```

`index.html`을 파일로 바로 열어도 되지만, 폰트·OG 이미지는 서버로 열 때 가장 정확합니다.
`?rsvp=1`로 열면 RSVP 시트가 바로 뜹니다(카톡 안내용 딥링크).

## GitHub Pages 배포

gh(GitHub CLI)가 사용자 계정으로 로그인돼 있으면 한 줄로 끝납니다:

```bash
cd work/invite/web
tools/deploy_pages.sh <계정>/<리포지토리> public
```

수동으로 올릴 때:

```bash
# 1) 이 폴더를 그대로 리포지토리 루트로 올린다 (tools/는 올리지 않아도 됨)
cd work/invite/web
git init -b main
git add index.html styles.css app.js config.js assets robots.txt .nojekyll
git commit -m "COUNTDOWN web invitation"
git remote add origin git@github.com:<계정>/<리포지토리>.git
git push -u origin main

# 2) Settings → Pages → Source: Deploy from a branch → main / (root) → Save
#    공개 주소 예: https://<계정>.github.io/<리포지토리>/
```

- 리포지토리가 **public**이어야 무료 Pages를 쓸 수 있습니다. 주소를 아는 사람은 누구나 열 수 있으니(카톡 배포 전제) `robots.txt` + `<meta name="robots" content="noindex">`로 검색 노출만 막아 두었습니다.
- 배포 후 `index.html`의 `og:image`/`twitter:image`를 **절대 주소**로 바꿔 주세요.
  예: `https://<계정>.github.io/<리포지토리>/assets/og.jpg` (카톡 미리보기는 상대 경로를 읽지 않습니다)
- 회사 서버나 Vercel/Netlify에 올려도 파일 구조는 같습니다.

## RSVP 전송 연결 (중요)

지금 `config.js`의 `formEndpoint`는 **비어 있습니다.** 이 상태에서 게스트가 신청하면
"입력하신 내용은 저장되지 않았습니다"라는 안내와 함께 입력 내용이 표시되고 **복사 버튼**이 나옵니다.
(조용히 성공한 척하지 않습니다.) 실제 접수를 받으려면 아래 중 하나를 연결하세요.

```js
// config.js
window.INVITE_CONFIG = {
  eventStart: "2026-12-31T19:00:00+09:00",
  formEndpoint: "https://formspree.io/f/xxxxxxxx",
  formMode: "form"
};
```

### 1) Formspree (가장 간단, 무료 50건/월)

1. formspree.io 가입 → New form → 받는 메일 주소 지정 → Form endpoint 복사
2. `formEndpoint`에 넣고 `formMode: "form"`
3. 테스트로 한 건 보내 본 뒤 스팸함까지 확인

### 2) Google Apps Script → Google Sheet (무료, 개인정보가 구글 계정에 남음)

```js
// 스프레드시트 → 확장 프로그램 → Apps Script
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('RSVP');
  var d = e.parameter;
  sheet.appendRow([new Date(), d.affiliation, d.name, d.birthdate, d.phone_last4, d._event, d._page]);
  return ContentService.createTextOutput(JSON.stringify({ok: true})).setMimeType(ContentService.MimeType.JSON);
}
```

배포 → 웹 앱 → 실행: 나 / 액세스: **모든 사용자** → `/exec` 주소를 `formEndpoint`에 넣고 `formMode: "no-cors"`.
(`no-cors`는 응답을 읽지 못하므로 "전송됨"까지만 확인됩니다. 접수 여부는 시트에서 확인하세요.)

### 3) FormSubmit (가입 없이 메일로)

`formEndpoint: "https://formsubmit.co/ajax/받는주소"`, `formMode: "form"`.
첫 전송 시 FormSubmit이 보내는 **활성화 메일**을 한 번 승인해야 이후 접수가 됩니다.

전송 데이터(4항목 + 메타):

```json
{ "affiliation": "빌보드코리아", "name": "홍길동", "birthdate": "1991-05-04",
  "phone_last4": "2738",
  "_event": "2026 BILLBOARD KOREA NIGHT : COUNTDOWN",
  "_submitted_at": "2026-12-31T10:00:00.000Z", "_page": "https://.../" }
```

생년월일은 `YYMMDD`(910504) 또는 `YYYY-MM-DD`(1991-05-04)로 입력받아 **항상 `YYYY-MM-DD`로 정규화**해 보냅니다.
현장 체크인 미니앱(`COUNTDOWN 체크인`)과 같은 4항목이라, 접수분을 명단으로 옮겨 바로 대조할 수 있습니다.

## 문구·디자인 바꾸기

- 행사 정보, 초대 문구, 라인업, 오시는 길: `index.html`
- 색·간격·타이포: `styles.css` 상단 `:root` 변수 (`--mint`, `--bg`, `--shell` …)
- 포스터를 새 키비주얼로 교체: `work/invite/console/poster_full.jpg`를 바꾼 뒤
  ```bash
  python3 tools/build_assets.py
  ```

## 검증

```bash
python3 tools/verify.py       # 경로·문법·문구·라인업 표기 검사
python3 tools/test_submit.py  # RSVP 전송 3경로 기능 테스트 (playwright 필요)
python3 tools/shoot.py        # 렌더 스크린샷 (tools/shots/)
```

2026-12-18 기준: `verify.py` 통과, `test_submit.py` 3경로 모두 PASS, 390px 화면 가로 스크롤 없음
(`scrollWidth 390`), 콘솔·페이지 오류 0건.
