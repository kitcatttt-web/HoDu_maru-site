/**
 * 💕 커플 사이트 · 설정 파일 (config.js)
 * ------------------------------------------------------------
 * 1) Supabase를 연결하면 둘이 같은 데이터를 함께 보고 저장해요.
 *    Supabase 대시보드 → Project Settings → API 에서
 *    Project URL 과 anon public key 를 복사해 아래에 붙여넣으세요.
 *
 *    두 값을 비워 두면 "이 기기에만 저장" 미리보기 모드로 동작해요.
 *    (사이트의 [설정] 화면에서도 연결 정보를 넣을 수 있어요.)
 *
 * 2) 준비 방법은 DEPLOY.md 와 supabase-schema.sql 을 확인하세요.
 */

export const CONFIG = {
  // 예: 'https://abcdefghijklmn.supabase.co'
  supabaseUrl: 'https://tseodswcttbegealujed.supabase.co',
  // Supabase publishable(공개) 키 — 사이트에 넣어도 되는 키예요
  supabaseAnonKey: 'sb_publishable_L0CMr1fomz0RnIp4YWLWEA_v8KmfTFH',

  // 사진을 저장할 Storage 버킷 이름 (supabase-schema.sql 이 이 이름으로 만들어요)
  photoBucket: 'couple-photos',

  // 설정을 저장하는 행의 id (그대로 두면 됩니다)
  coupleId: 'main',

  // 사이트 첫 실행 시 기본값 — [설정] 화면에서 언제든 바꿀 수 있어요.
  // 생일은 'YYYY-MM-DD' 또는 'MM-DD'(연도 없이 월·일만) 형식을 지원해요.
  // 'MM-DD'로 두면 화면에 월·일만 표시되고, 나이·출생연도는 표시하지 않아요.
  defaults: {
    nameA: '나',
    nameB: '너',
    birthdayA: '',
    birthdayB: '',
    startDate: '',
  },
};

const REMOTE_CONFIG_KEY = 'coupleSite.remoteConfig.v1';

/** [설정] 화면에서 입력해 이 브라우저에 저장해 둔 연결 정보 */
export function getStoredRemoteConfig() {
  try {
    const raw = localStorage.getItem(REMOTE_CONFIG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.supabaseUrl !== 'string' || typeof parsed.supabaseAnonKey !== 'string') return null;
    return parsed;
  } catch (err) {
    return null;
  }
}

export function setStoredRemoteConfig(supabaseUrl, supabaseAnonKey) {
  localStorage.setItem(
    REMOTE_CONFIG_KEY,
    JSON.stringify({
      supabaseUrl: String(supabaseUrl || '').trim().replace(/\/+$/, ''),
      supabaseAnonKey: String(supabaseAnonKey || '').trim(),
    })
  );
}

export function clearStoredRemoteConfig() {
  try {
    localStorage.removeItem(REMOTE_CONFIG_KEY);
  } catch (err) {
    /* ignore */
  }
}

export function hasStoredRemoteConfig() {
  return Boolean(getStoredRemoteConfig());
}

/** config.js 값 + 이 브라우저에 저장한 연결 정보를 합친 실제 설정 */
export function getEffectiveConfig() {
  const override = getStoredRemoteConfig();
  const url = String(override?.supabaseUrl || CONFIG.supabaseUrl || '').trim().replace(/\/+$/, '');
  const anonKey = String(override?.supabaseAnonKey || CONFIG.supabaseAnonKey || '').trim();
  return {
    ...CONFIG,
    supabaseUrl: url,
    supabaseAnonKey: anonKey,
    photoBucket: CONFIG.photoBucket || 'couple-photos',
    coupleId: CONFIG.coupleId || 'main',
  };
}

export function isCloudConfig(cfg) {
  return Boolean(cfg && cfg.supabaseUrl && cfg.supabaseAnonKey);
}

export function isCloudEnabled() {
  return isCloudConfig(getEffectiveConfig());
}
