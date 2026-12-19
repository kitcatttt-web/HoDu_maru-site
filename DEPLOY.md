# 💕 커플 사이트 — 배포 안내서 (DEPLOY.md)

기념일(D-Day) · 서로의 생일 · 하루 일과 · 사진첩을 담는 둘만의 웹사이트예요.
**빌드 과정이 없는 순수 HTML/CSS/JS**라서 파일을 그대로 올리기만 하면 됩니다.

---

## 📁 파일 목록

| 파일 | 하는 일 |
| --- | --- |
| `index.html` | 사이트의 뼈대 (이 파일이 첫 화면) |
| `styles.css` | 크림 + 블러시 로즈 디자인 (모바일 우선, 390px~데스크톱) |
| `config.js` | Supabase 연결 값 · 기본 이름/날짜 설정 |
| `storage.js` | 저장소 어댑터 — 로컬(IndexedDB) / 클라우드(Supabase) |
| `app.js` | 화면과 기능 전부 (디데이, 생일, 일과, 사진첩, 잠금) |
| `supabase-schema.sql` | Supabase 테이블·정책·버킷·기본값 SQL |
| `DEPLOY.md` | 이 안내서 |

기본값으로 이미 채워져 있는 것:

- 이름: **나 ♥ 너** (사이트의 **[설정]** 화면에서 바꿀 수 있어요)
- 시작일·생일: **비어 있어요** — 처음 열면 홈 화면에서 바로 입력할 수 있어요

---

## 0단계 · 내 컴퓨터에서 먼저 미리 보기

ES 모듈을 쓰기 때문에 `index.html`을 두 번 클릭해서 여는 방식(`file://`)으로는 동작하지 않아요.
터미널에서 아래처럼 로컬 서버를 켜고 여세요.

```bash
cd couple-site
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 열기
```

이 상태에서는 **미리보기 모드(이 기기에만 저장)** 로 동작해요.
사진과 기록은 브라우저의 IndexedDB에 저장돼요. (지금은 둘이 함께 볼 수 없어요 → 아래에서 Supabase를 연결)

---

## 1단계 · Supabase (무료 저장소) 만들기

둘의 기록과 사진을 같은 곳에 저장하려면 Supabase가 필요해요. 무료 플랜(500MB DB + 1GB Storage)으로 충분합니다.

1. <https://supabase.com> → **Start your project** → GitHub 계정으로 로그인
2. **New project**
   - Name: 아무거나 (예: `couple-site`)
   - Database Password: 아무 비밀번호나 정해 두세요 (이 사이트에선 따로 쓰지 않아요)
   - Region: **Northeast Asia (Seoul)**
   - Plan: **Free**
3. 프로젝트가 준비되면 왼쪽 메뉴 **SQL Editor** → **New query**
4. 이 폴더의 `supabase-schema.sql` 내용을 **통째로 붙여넣고 Run ▶**
   - 테이블 4개(`couple_settings`, `anniversaries`, `daily_logs`, `photos`)
   - Storage 버킷 `couple-photos`
   - 기본값(이름 '나'/'너', 날짜는 비어 있음)
   - RLS 정책까지 한 번에 만들어져요. (두 번 실행해도 안전해요)

## 2단계 · 연결 값 복사하기

Supabase 왼쪽 아래 **Project Settings (⚙) → API** 에서 두 값을 복사하세요.

- **Project URL** — `https://xxxxxxxx.supabase.co`
- **Project API keys → `anon` `public`** — `eyJhbGciOi...` 로 시작하는 긴 문자열

> `anon public` 키는 이름 그대로 공개해도 되는 키예요. (비밀 키가 아니라 사이트에 넣으라고 만든 키입니다. 진짜 보안은 SQL 안의 RLS 정책이 담당해요 — 아래 "보안 한계" 참고)

### 연결하는 방법 (둘 중 하나)

**방법 A — `config.js` 에 붙여넣기 (배포용으로 추천)**

```js
export const CONFIG = {
  supabaseUrl: 'https://xxxxxxxx.supabase.co',
  supabaseAnonKey: 'eyJhbGciOi...',
  ...
};
```

**방법 B — 사이트 화면에서 넣기**

사이트 → **[설정]** → "저장 방식" 카드 → **Supabase 연결 정보 직접 넣기** 에서
URL과 키를 넣고 **연결하기**를 누르면 이 브라우저에만 저장되고 새로고침돼요. (빠른 테스트용)

---

## 3단계 · GitHub Pages 에 올리기 (`@kitcatttt-web`)

GitHub Pages는 무료이고, 주소가 아래처럼 생겨요.

- 저장소 이름을 **`couple-site`** 로 만들면 → `https://kitcatttt-web.github.io/couple-site/`
- 저장소 이름을 **`kitcatttt-web.github.io`** 로 만들면 → `https://kitcatttt-web.github.io/`

### 방법 A — GitHub 웹사이트에서 파일 올리기 (제일 쉬움)

1. <https://github.com> 로그인 (`kitcatttt-web`)
2. **New repository** → Repository name `couple-site` → **Public** → **Create repository**
   - (Public 저장소에서도 `anon` 키는 공개 키라 괜찮아요. 단, 사이트 주소는 공개 목록에 뜨니 아무에게나 알려 주지 마세요!)
3. **Add file → Upload files** 로 `couple-site` 폴더 안의 파일 **7개**를 모두 드래그해서 올리기
   - `index.html`, `styles.css`, `config.js`, `storage.js`, `app.js`, `supabase-schema.sql`, `DEPLOY.md`
   - (2단계 방법 A로 연결했다면 `config.js`는 미리 값이 들어간 상태로 올리면 돼요)
4. **Commit changes**
5. 저장소 → **Settings → Pages**
   - Source: **Deploy from a branch**
   - Branch: **main** / **/ (root)** → **Save**
6. 1~3분 뒤 **`https://kitcatttt-web.github.io/couple-site/`** 가 열려요!

### 방법 B — 터미널(git)로 올리기

```bash
cd couple-site
git init -b main
git add .
git commit -m "💕 couple site"
git remote add origin https://github.com/kitcatttt-web/couple-site.git
git push -u origin main
```

그다음 GitHub 저장소 → **Settings → Pages → Deploy from a branch → main / (root) → Save**.

> 페이지 주소를 바꾸거나 지우면 저장된 사진을 불러오지 못해요. 주소는 그대로 두세요.

### 대안 · Vercel / Cloudflare Pages

- **Vercel**: <https://vercel.com> → GitHub로 로그인 → **Add New → Project** → `couple-site` 저장소 Import
  → Framework Preset: **Other** → Build Command 비우기 → Output Directory 비우기 → **Deploy**
- **Cloudflare Pages**: 대시보드 → **Workers & Pages → Create → Pages → Connect to Git** → 저장소 선택
  → Framework preset: **None** → Build command 비우기 → Build output directory: `/` → **Save and Deploy**

---

## 4단계 · 처음 열었을 때 확인할 것

1. 홈 화면에 **"함께한 지 N일"** 과 **다음 기념일(200일 등)**, **생일 카드 두 개(나 / 너)** 가 보이면 성공!
2. **[설정]** 에서 이름·시작일·생일이 맞는지 확인 → 필요하면 **[설정]** → **잠금 켜기** 로 숫자 비밀번호(4~8자리)를 걸어 두세요.
3. **하루 일과** 에서 오늘 기록을 하나 남기고, **사진첩** 에서 사진을 한 장 올려 확인해 보세요.
4. 상대방(또는 다른 기기)에서도 같은 주소로 들어가 같은 내용이 보이는지 확인해 보세요.

> 두 기기에서 동시에 수정하면 나중에 저장한 쪽이 이겨요. 한쪽에서 저장한 뒤 다른 기기는 화면을 다시 열거나 헤더의 **↻** 버튼으로 새로고침하면 돼요.

---

## 🔐 보안 한계 (꼭 읽어 주세요)

이 사이트는 **로그인 없는 2인용 사이트**로 만들었어요. 그래서:

- `supabase-schema.sql` 의 정책은 **anon 키를 가진 사람이면 누구나** 4개 테이블을 읽고 쓸 수 있게 열어 둡니다.
  - `anon` 키는 사이트 소스(`config.js`)에 들어 있어서, 사이트 주소를 아는 사람이 소스를 보면 키를 볼 수 있어요.
  - 즉 **사이트 주소를 공개하지 않는 것**이 첫 번째 보호선이에요. (검색 엔진에는 안 뜨지만, 링크를 아는 사람은 열 수 있어요)
- 사이트 안의 **잠금 비밀번호**는 화면을 가리는 용도예요. 사이트를 여는 사람에게 비밀번호 창을 띄워 가볍게 엿보는 걸 막아 주지만, API로 직접 접근하는 사람까지 막지는 못해요. (비밀번호는 원문이 아니라 SHA-256 해시로 저장돼요)
- **더 강한 보안이 필요하면**: Supabase **Authentication**(이메일 매직링크 등)을 켜고, SQL 정책의 `to anon` 을 `to authenticated` 로 바꾼 뒤 로그인 화면을 추가하면 돼요. (지금 범위에는 넣지 않았어요 — 필요하면 알려 주세요)
- 사진 버킷 `couple-photos` 는 사진을 바로 보여 주기 위해 **Public** 버킷이에요. 파일 경로는 추측하기 어려운 임의 ID(`photos/<uuid>.jpg`)지만, 경로를 아는 사람은 볼 수 있어요.

정리: **가까운 사람이 우연히 엿보는 걸 막는 수준**의 잠금이에요. 아주 민감한 사진은 올리지 않는 게 안전해요.

---

## 🛠 문제 해결

| 증상 | 해결 |
| --- | --- |
| "데이터를 불러오지 못했어요 … does not exist / schema cache" | Supabase SQL Editor에서 `supabase-schema.sql` 을 실행하세요. |
| 사진 업로드가 실패해요 | Storage → `couple-photos` 버킷이 있고 Public 인지 확인하세요. SQL을 다시 실행하면 정책이 복구돼요. |
| 사이트가 하얗게만 보여요 | 주소가 `https://` 인지 확인하세요. (또는 0단계처럼 로컬 서버로 열었는지) |
| 두 기기 내용이 달라요 | 한쪽에서 저장한 뒤 다른 기기에서 헤더의 **↻** 를 누르거나 새로고침하세요. |
| 미리보기 모드에서 올린 사진이 배포 후 안 보여요 | 미리보기 모드 데이터는 그 브라우저에만 있어요. 배포 후 Supabase에 다시 올려 주세요. |
| 잠금 비밀번호를 잊었어요 | Supabase SQL Editor에서 아래 SQL을 실행하면 잠금만 꺼져요. (로컬 미리보기 모드라면 브라우저 사이트 데이터를 지우면 전체가 초기화돼요) |

```sql
update public.couple_settings
   set data = jsonb_set(jsonb_set(jsonb_set(data, '{passcodeEnabled}', 'false'::jsonb),
                                  '{passcodeHash}', '""'::jsonb),
                        '{passcodeSalt}', '""'::jsonb)
 where id = 'main';
```

---

## 📝 동작 메모

- **D-Day**: 시작일을 1일째로 세어 `함께한 지 N일`을 계산해요. 100일·200일… + 1주년·2주년… 기념일을 자동으로 세어 다가오는 4개를 보여 줘요.
- **생일**: 생일은 `YYYY-MM-DD` 또는 `MM-DD` 형식을 지원해요. 월·일만 넣으면 출생연도 없이 D-day만 세요.
- **사진 압축**: 올리기 전에 브라우저에서 최대 1440px · JPEG 품질 82%로 줄여서 저장해요.
- **로컬 모드**: IndexedDB를 써서 사진을 Chrome의 5MB localStorage 한도에 걸리지 않게 저장해요.
- **라우팅**: `#home`, `#log`, `#gallery`, `#settings` — 휴대폰 뒤로가기가 탭 이동으로 동작해요.
