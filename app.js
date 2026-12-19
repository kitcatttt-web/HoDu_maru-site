/**
 * 💕 커플 사이트 · app.js
 * ------------------------------------------------------------
 * 우리 일정(D-Day) · 서로의 생일 · 하루 일과 · 사진첩 · 잠금
 * 순수 HTML/CSS/JS(ES 모듈) — 빌드 과정 없음.
 */

import {
  CONFIG,
  getEffectiveConfig,
  hasStoredRemoteConfig,
  setStoredRemoteConfig,
  clearStoredRemoteConfig,
} from './config.js?v=20261219-3';
import { createStorage, genId } from './storage.js?v=20261219-3';

/* ============================================================
 * 상수 & 아이콘
 * ============================================================ */

const MOODS = ['😊', '🥰', '😍', '😌', '🤗', '😴', '😢', '😡', '🥳', '😋', '🤩', '💕'];
const ANN_ICONS = ['🎉', '💕', '🎂', '🍒', '🌸', '✈️', '🎬', '🎁', '🍰', '🌙', '⭐', '🎈'];
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const VIEWS = ['home', 'log', 'gallery', 'settings'];

const ICON = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.4-4.5-9.2-9.1C1.5 7.7 3.6 4.6 6.9 4.6c2 0 3.6 1 4.4 2.5l.7 1.2.7-1.2c.8-1.5 2.4-2.5 4.4-2.5 3.3 0 5.4 3.1 4.1 6.8-1.8 4.6-9.2 9.1-9.2 9.1z"/></svg>',
  log: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v20H7.5A2.5 2.5 0 0 1 5 19.5z"/><path d="M5 19.5A2.5 2.5 0 0 1 7.5 17H19"/><path d="M9 7h6M9 11h4"/></svg>',
  gallery: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h9M17.5 6H20M4 12h2.5M11 12h9M4 18h7M15 18h5"/><circle cx="15.2" cy="6" r="2.2"/><circle cx="8.8" cy="12" r="2.2"/><circle cx="13" cy="18" r="2.2"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  chevL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>',
  chevR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg>',
  ribHeart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.3-8.8-8.6C1.8 7.8 3.9 4.8 7 4.8c2 0 3.6 1 4.5 2.4.1.2.4.2.5 0 .9-1.4 2.5-2.4 4.5-2.4 3.1 0 5.2 3 3.8 6.6C19 15.7 12 20 12 20z"/></svg>',
  ribCal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h2M14 14h2M8 17.2h2"/></svg>',
  ribBook: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v18H7.5A2.5 2.5 0 0 1 5 18.5z"/><path d="M5 18.5A2.5 2.5 0 0 1 7.5 16H19"/><path d="M9 7.5h6M9 11h4"/></svg>',
  ribCam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13.5" r="3.4"/><path d="M8.5 7l1.2-2.2h4.6L15.5 7"/></svg>',
};

const NAV_ITEMS = [
  { view: 'home', label: '홈', icon: ICON.home },
  { view: 'log', label: '일과', icon: ICON.log },
  { view: 'gallery', label: '사진첩', icon: ICON.gallery },
  { view: 'settings', label: '설정', icon: ICON.settings },
];

/* ============================================================
 * 상태
 * ============================================================ */

let storage = null;
let modalCleanup = null;
let activeLogDraft = null;
let activePhotoDraft = null;
let toastTimer = null;
let autoRefreshBound = false;

const S = {
  settings: null,
  anniversaries: [],
  logs: [],
  photos: [],
  view: 'home',
  unlocked: false,
  loadedAt: 0,
  logFilters: { author: 'all', mood: 'all', date: '' },
  galleryTag: 'all',
  scheduleView: 'calendar', // 'calendar' | 'list'
  calYear: null,
  calMonth: null,
  calSelected: null,
  calInit: false,
  lightbox: null, // { ids: [], index, context }
};

/* ============================================================
 * 작은 도우미
 * ============================================================ */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ---------- 날짜 ---------- */

function ymdOf(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function todayYMD() {
  return ymdOf(new Date());
}
function parseYMD(str) {
  const [y, m, d] = String(str || '').split('-').map(Number);
  return new Date(y || 1970, (m || 1) - 1, d || 1);
}
function toUTC(str) {
  const [y, m, d] = String(str || '').split('-').map(Number);
  return Date.UTC(y || 1970, (m || 1) - 1, d || 1);
}
/** to - from (일수) */
function diffDays(fromStr, toStr) {
  return Math.round((toUTC(toStr) - toUTC(fromStr)) / 86400000);
}
function addDays(ymdStr, n) {
  const d = parseYMD(ymdStr);
  d.setDate(d.getDate() + n);
  return ymdOf(d);
}
function addYearsYMD(ymdStr, k) {
  const d = parseYMD(ymdStr);
  return ymdOf(new Date(d.getFullYear() + k, d.getMonth(), d.getDate()));
}
function daysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}
function fmtDateDot(str) {
  if (!str) return '';
  const d = parseYMD(str);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}
function fmtDateNice(str) {
  if (!str) return '';
  const d = parseYMD(str);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return `${sameYear ? '' : d.getFullYear() + '년 '}${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEKDAYS[d.getDay()]})`;
}
function ddayText(days) {
  if (days === 0) return '오늘';
  if (days > 0) return `D-${days}`;
  return `D+${-days}`;
}
function nextYearlyOccurrence(ymdStr, todayStr) {
  if (!ymdStr) return null;
  const d = parseYMD(ymdStr);
  const today = parseYMD(todayStr);
  const y = today.getFullYear();
  let occ = ymdOf(new Date(y, d.getMonth(), d.getDate()));
  if (diffDays(todayStr, occ) < 0) {
    occ = ymdOf(new Date(y + 1, d.getMonth(), d.getDate()));
  }
  return occ;
}

/* ---------- 생일 ('YYYY-MM-DD' 또는 'MM-DD') ---------- */

function parseBirthday(str) {
  if (!str) return null;
  const parts = String(str).split('-').map(Number);
  if (parts.length === 3) {
    const [year, month, day] = parts;
    if (year >= 1900 && year <= 2100 && month >= 1 && month <= 12 && day >= 1 && day <= 31) return { year, month, day };
    return null;
  }
  if (parts.length === 2) {
    const [month, day] = parts;
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) return { year: null, month, day };
    return null;
  }
  return null;
}
function toBirthdayString(month, day, year) {
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return year ? `${year}-${mm}-${dd}` : `${mm}-${dd}`;
}
function birthdayOccurrence(birthdayStr, todayStr) {
  const b = parseBirthday(birthdayStr);
  if (!b) return null;
  const today = parseYMD(todayStr);
  const y = today.getFullYear();
  let occ = ymdOf(new Date(y, b.month - 1, b.day));
  if (diffDays(todayStr, occ) < 0) {
    occ = ymdOf(new Date(y + 1, b.month - 1, b.day));
  }
  return occ;
}
function birthdayInfo(birthday, todayStr) {
  const b = parseBirthday(birthday);
  if (!b) return null;
  const occ = birthdayOccurrence(birthday, todayStr);
  return {
    occurrence: occ,
    daysLeft: diffDays(todayStr, occ),
    birth: birthday,
    month: b.month,
    day: b.day,
    year: b.year,
  };
}

/* ---------- 해시 (잠금용) ---------- */

function fnvHash(str) {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 'fnv:' + (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}
async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return 'sha256:' + [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function hashPasscode(code, salt) {
  const text = `${salt}:${code}`;
  if (typeof crypto !== 'undefined' && crypto.subtle && window.isSecureContext) {
    try {
      return await sha256Hex(text);
    } catch (err) {
      /* 아래 fallback */
    }
  }
  return fnvHash(text);
}
async function verifyPasscode(code, storedHash, salt) {
  if (!storedHash) return false;
  const text = `${salt || ''}:${code}`;
  if (String(storedHash).startsWith('sha256:')) {
    if (typeof crypto !== 'undefined' && crypto.subtle && window.isSecureContext) {
      try {
        return (await sha256Hex(text)) === storedHash;
      } catch (err) {
        return false;
      }
    }
    return false;
  }
  return fnvHash(text) === storedHash;
}
function randomHex(len) {
  const bytes = new Uint8Array(Math.ceil(len / 2));
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, len);
}

/* ---------- 토스트 / 확인창 / 모달 ---------- */

function toast(message) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

function showConfirm({ title, message, confirmText = '삭제', cancelText = '취소', danger = true }) {
  return new Promise((resolve) => {
    const root = $('#confirm-root');
    root.innerHTML = `
      <div class="modal-overlay confirm-overlay">
        <div class="confirm-box" role="alertdialog" aria-modal="true">
          <h3 class="confirm-title">${esc(title)}</h3>
          <p class="confirm-msg">${esc(message || '')}</p>
          <div class="confirm-actions">
            <button type="button" class="btn btn-soft" data-cf="cancel">${esc(cancelText)}</button>
            <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-cf="ok">${esc(confirmText)}</button>
          </div>
        </div>
      </div>`;
    const finish = (val) => {
      root.innerHTML = '';
      document.removeEventListener('keydown', onKey);
      resolve(val);
    };
    root.querySelector('[data-cf="cancel"]').addEventListener('click', () => finish(false));
    root.querySelector('[data-cf="ok"]').addEventListener('click', () => finish(true));
    const overlay = root.querySelector('.confirm-overlay');
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) finish(false);
    });
    const onKey = (e) => {
      if (e.key === 'Escape') finish(false);
    };
    document.addEventListener('keydown', onKey);
    try {
      root.querySelector('[data-cf="ok"]').focus();
    } catch (err) {
      /* ignore */
    }
  });
}

function openModal(html, onMount) {
  if (modalCleanup) {
    try {
      modalCleanup();
    } catch (err) {
      /* ignore */
    }
    modalCleanup = null;
  }
  const root = $('#modal-root');
  root.innerHTML = html;
  document.body.classList.add('modal-open');
  if (typeof onMount === 'function') {
    const cleanup = onMount(root);
    if (typeof cleanup === 'function') modalCleanup = cleanup;
  }
}

function closeModal() {
  if (modalCleanup) {
    try {
      modalCleanup();
    } catch (err) {
      /* ignore */
    }
    modalCleanup = null;
  }
  const root = $('#modal-root');
  if (root) root.innerHTML = '';
  document.body.classList.remove('modal-open');
}

/* ---------- 사진 압축 (업로드 전 가볍게 줄이기) ---------- */

async function loadImageSource(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch (err) {
      /* 다음 방법 시도 */
    }
    try {
      return await createImageBitmap(file);
    } catch (err) {
      /* 아래 img 방식 */
    }
  }
  return await new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('이 사진은 브라우저에서 열 수 없어요. (HEIC 등은 JPEG로 저장 후 다시 시도해 주세요)'));
    };
    img.src = url;
  });
}

async function compressImage(file, { maxDim = 1440, quality = 0.82 } = {}) {
  if (!file || !String(file.type || '').startsWith('image/')) {
    throw new Error('이미지 파일만 올릴 수 있어요');
  }
  const src = await loadImageSource(file);
  const sw = src.width || src.naturalWidth || 0;
  const sh = src.height || src.naturalHeight || 0;
  if (!sw || !sh) throw new Error('이미지 크기를 읽을 수 없어요');
  const scale = Math.min(1, maxDim / Math.max(sw, sh));
  const w = Math.max(1, Math.round(sw * scale));
  const h = Math.max(1, Math.round(sh * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(src, 0, 0, w, h);
  if (typeof src.close === 'function') {
    try {
      src.close();
    } catch (err) {
      /* ignore */
    }
  }
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
  if (!blob) throw new Error('사진을 변환하지 못했어요');
  return { blob, width: w, height: h };
}

/* ============================================================
 * 설정 값 정리 & 저장
 * ============================================================ */

function defaultSettings() {
  const d = CONFIG.defaults || {};
  return {
    nameA: d.nameA || '나',
    nameB: d.nameB || '너',
    startDate: d.startDate || '',
    birthdayA: d.birthdayA !== undefined ? d.birthdayA : '',
    birthdayB: d.birthdayB !== undefined ? d.birthdayB : '',
    passcodeEnabled: false,
    passcodeHash: '',
    passcodeSalt: '',
    updatedAt: '',
  };
}

function normalizeSettings(raw) {
  const base = defaultSettings();
  if (!raw || typeof raw !== 'object') return base;
  const out = { ...base };
  for (const key of ['nameA', 'nameB', 'startDate', 'birthdayA', 'birthdayB', 'passcodeHash', 'passcodeSalt', 'updatedAt']) {
    if (typeof raw[key] === 'string') out[key] = raw[key];
  }
  if (!out.nameA.trim()) out.nameA = base.nameA;
  if (!out.nameB.trim()) out.nameB = base.nameB;
  out.passcodeEnabled = Boolean(raw.passcodeEnabled && out.passcodeHash);
  if (!out.passcodeEnabled) {
    out.passcodeHash = '';
    out.passcodeSalt = '';
  }
  return out;
}

async function persistSettings() {
  S.settings.updatedAt = new Date().toISOString();
  await storage.saveSettings({ ...S.settings });
}

/* ============================================================
 * 초기화 · 불러오기 · 라우팅
 * ============================================================ */

function getViewFromHash() {
  const v = (location.hash || '').replace(/^#\/?/, '');
  return VIEWS.includes(v) ? v : 'home';
}

async function loadData() {
  const data = await storage.loadAll();
  S.settings = normalizeSettings(data.settings);
  S.anniversaries = Array.isArray(data.anniversaries) ? data.anniversaries : [];
  S.logs = Array.isArray(data.logs) ? data.logs : [];
  S.photos = Array.isArray(data.photos) ? data.photos : [];
  S.loadedAt = Date.now();
}

function updateBrand() {
  if (!S.settings) return;
  const text = `${S.settings.nameA} ♥ ${S.settings.nameB}`;
  const brand = $('#brand-names');
  if (brand) brand.innerHTML = `${esc(S.settings.nameA)} <span class="brand-heart" aria-hidden="true">♥</span> ${esc(S.settings.nameB)}`;
  document.title = `${text} · 우리의 페이지`;
}

function renderNav() {
  const make = () =>
    NAV_ITEMS.map(
      (it) => `
      <button type="button" class="nav-item ${S.view === it.view ? 'active' : ''}" data-action="nav" data-view="${it.view}" aria-current="${S.view === it.view ? 'page' : 'false'}">
        ${it.icon}<span>${it.label}</span>
      </button>`
    ).join('');
  const bottom = $('#bottom-nav');
  const top = $('#top-nav');
  if (bottom) bottom.innerHTML = make();
  if (top) top.innerHTML = make();
}

function bannerDismissed() {
  try {
    return sessionStorage.getItem('couple-banner-dismissed') === '1';
  } catch (err) {
    return false;
  }
}

function renderPreviewBanner() {
  const el = $('#preview-banner');
  const refreshBtn = $('#refresh-btn');
  const isLocal = storage && storage.mode === 'local';
  if (refreshBtn) refreshBtn.hidden = !(storage && storage.mode === 'cloud');
  if (!el) return;
  if (!isLocal || bannerDismissed()) {
    el.hidden = true;
    el.innerHTML = '';
    return;
  }
  el.hidden = false;
  el.innerHTML = `
    <span class="banner-text">📱 미리보기 모드 · 지금은 이 기기에만 저장돼요</span>
    <button type="button" class="banner-link" data-action="open-settings">연결 방법</button>
    <button type="button" class="banner-x" data-action="dismiss-banner" aria-label="안내 닫기">✕</button>`;
}

function navigate(view) {
  if (!VIEWS.includes(view)) view = 'home';
  if (S.view === view) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  S.view = view;
  try {
    history.pushState({ view }, '', '#' + view);
  } catch (err) {
    location.hash = '#' + view;
  }
  render();
  window.scrollTo({ top: 0 });
  const root = $('#view-root');
  if (root) root.focus({ preventScroll: true });
}

function render() {
  if (!S.unlocked) return;
  renderNav();
  renderPreviewBanner();
  const root = $('#view-root');
  if (!root) return;
  if (S.view === 'home') renderHome(root);
  else if (S.view === 'log') renderLog(root);
  else if (S.view === 'gallery') renderGallery(root);
  else renderSettings(root);
  hydratePhotos(root);
}

async function hydratePhotos(root) {
  const imgs = $$('img[data-photo-id]', root);
  await Promise.all(
    imgs.map(async (img) => {
      const id = img.dataset.photoId;
      if (!id) return;
      try {
        const url = await storage.getPhotoURL(id);
        if (url) img.src = url;
      } catch (err) {
        /* 사진을 못 불러와도 나머지 화면은 그대로 */
      }
    })
  );
}

function renderFatal(err) {
  const root = $('#view-root');
  if (!root) return;
  const isLocal = !storage || storage.mode === 'local';
  root.innerHTML = `
    <div class="card fatal-card">
      <div class="empty-emoji">🥺</div>
      <h1 class="empty-title">데이터를 불러오지 못했어요</h1>
      <p class="empty-text">${isLocal ? '이 브라우저의 저장소를 열지 못했어요.' : 'Supabase에 연결하지 못했어요.'}</p>
      <p class="fatal-msg">${esc(err && err.message ? err.message : String(err))}</p>
      <div class="fatal-actions">
        <button type="button" class="btn btn-primary btn-sm" data-action="retry-init">다시 시도</button>
        ${!isLocal && hasStoredRemoteConfig() ? '<button type="button" class="btn btn-soft btn-sm" data-action="force-local">연결 지우고 미리보기로 열기</button>' : ''}
      </div>
    </div>`;
}

function showApp() {
  const shell = $('#app-shell');
  const lock = $('#lock-screen');
  if (shell) shell.hidden = false;
  if (lock) {
    lock.hidden = true;
    lock.innerHTML = '';
  }
  updateBrand();
  renderNav();
  renderPreviewBanner();
  render();
  setupAutoRefresh();
}

function setupAutoRefresh() {
  if (autoRefreshBound) return;
  autoRefreshBound = true;
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible') return;
    if (!S.unlocked || !storage || storage.mode !== 'cloud') return;
    if ($('#modal-root').innerHTML || S.lightbox) return;
    if (S.view === 'settings') return;
    if (Date.now() - (S.loadedAt || 0) < 15000) return;
    try {
      await loadData();
      updateBrand();
      render();
    } catch (err) {
      /* 조용히 넘어가요 */
    }
  });
}

/* ============================================================
 * 홈 화면 (D-Day · 우리 일정 · 생일)
 * ============================================================ */

function computeMilestones(startDate, today) {
  const out = [];
  if (!startDate) return out;
  const start = parseYMD(startDate);

  // 100일, 200일 ... (첫날을 1일째로 세요)
  const dayNums = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700, 1800, 1900, 2000, 2200, 2500, 3000, 3650, 4000, 5000];
  let dayCount = 0;
  for (const n of dayNums) {
    const target = addDays(startDate, n - 1);
    const dl = diffDays(today, target);
    if (dl >= 0) {
      out.push({ key: 'day' + n, kind: 'day', label: `${n.toLocaleString('ko-KR')}일`, date: target, daysLeft: dl });
      dayCount += 1;
      if (dayCount >= 2) break;
    }
  }

  // 1주년, 2주년 ... (10주년까지 매년, 그 뒤로는 5년·10년 단위)
  let yearCount = 0;
  for (let k = 1; k <= 100 && yearCount < 2; k++) {
    const target = addYearsYMD(startDate, k);
    const dl = diffDays(today, target);
    if (dl >= 0) {
      out.push({ key: 'year' + k, kind: 'year', label: k === 1 ? '1주년' : `${k}주년`, date: target, daysLeft: dl });
      yearCount += 1;
    }
    if (k === 10) k = 14;
    else if (k === 15) k = 19;
    else if (k === 20) k = 24;
    else if (k === 25) k = 29;
    else if (k === 30) k = 39;
    else if (k === 40) k = 49;
    else if (k === 50) k = 59;
    else if (k === 60) k = 69;
    else if (k === 70) k = 79;
    else if (k === 80) k = 89;
    else if (k === 90) k = 99;
  }

  out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return out.slice(0, 4);
}

function getCustomAnnouncementViews(today) {
  return S.anniversaries
    .map((a) => {
      const occ = a.yearly ? nextYearlyOccurrence(a.date, today) : a.date;
      return { ...a, occurrence: occ, daysLeft: diffDays(today, occ) };
    })
    .sort((x, y) => {
      const fx = x.daysLeft >= 0 ? 0 : 1;
      const fy = y.daysLeft >= 0 ? 0 : 1;
      if (fx !== fy) return fx - fy;
      return fx === 0 ? x.daysLeft - y.daysLeft : y.daysLeft - x.daysLeft;
    });
}

/* ============================================================
 * 우리 일정 · 달력 보기
 * ============================================================ */

const CAL_DOT_ORDER = ['schedule', 'birthday', 'milestone'];
const CAL_DAY_MILESTONES = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700, 1800, 1900, 2000, 2200, 2500, 3000, 3650, 4000, 5000];
const CAL_YEAR_MILESTONES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 90, 100];

const STICKER_SVG = `
  <svg class="sticker-svg" viewBox="0 0 120 120" role="img" aria-label="Made with love">
    <defs>
      <path id="stickerArcTop" d="M 22 60 A 38 38 0 0 1 98 60"/>
      <path id="stickerArcBot" d="M 104 60 A 44 44 0 0 1 16 60"/>
    </defs>
    <path d="M60.0 13.0 Q70.7 6.1 78.0 16.6 Q90.6 14.3 93.2 26.8 Q105.7 29.4 103.4 42.0 Q113.9 49.3 107.0 60.0 Q113.9 70.7 103.4 78.0 Q105.7 90.6 93.2 93.2 Q90.6 105.7 78.0 103.4 Q70.7 113.9 60.0 107.0 Q49.3 113.9 42.0 103.4 Q29.4 105.7 26.8 93.2 Q14.3 90.6 16.6 78.0 Q6.1 70.7 13.0 60.0 Q6.1 49.3 16.6 42.0 Q14.3 29.4 26.8 26.8 Q29.4 14.3 42.0 16.6 Q49.3 6.1 60.0 13.0 Z" fill="#F2D27C"/>
    <circle cx="60" cy="60" r="45" fill="none" stroke="#2F2A1A" stroke-opacity="0.18" stroke-width="1"/>
    <text class="sticker-text"><textPath href="#stickerArcTop" startOffset="50%" text-anchor="middle">MADE WITH LOVE</textPath></text>
    <text class="sticker-text"><textPath href="#stickerArcBot" startOffset="50%" text-anchor="middle">OUR LITTLE PAGE</textPath></text>
    <path d="M60 74 C 51 67.6 44 62 44 55.6 C 44 51 47.5 48 51.4 48 C 54.6 48 57.6 49.9 60 53 C 62.4 49.9 65.4 48 68.6 48 C 72.5 48 76 51 76 55.6 C 76 62 69 67.6 60 74 Z" fill="#B84F24"/>
  </svg>`;

function ensureCalendarState() {
  const t = new Date();
  if (!S.calInit || S.calYear == null || S.calMonth == null) {
    S.calInit = true;
    S.calYear = t.getFullYear();
    S.calMonth = t.getMonth();
    S.calSelected = todayYMD();
  }
  return { y: S.calYear, m: S.calMonth };
}

function calMoveMonth(delta) {
  ensureCalendarState();
  let y = S.calYear;
  let m = S.calMonth + delta;
  if (m < 0) { m = 11; y -= 1; }
  if (m > 11) { m = 0; y += 1; }
  S.calYear = y;
  S.calMonth = m;
  const map = getMonthEvents(y, m);
  const dates = [...map.keys()].sort();
  S.calSelected = dates[0] || `${y}-${String(m + 1).padStart(2, '0')}-01`;
}

function calGoToday() {
  const t = new Date();
  S.calInit = true;
  S.calYear = t.getFullYear();
  S.calMonth = t.getMonth();
  S.calSelected = todayYMD();
}

/** 시작일에서 자동으로 나오는 기념일（처음 만난 날 · 100일 · 주년）중 해당 월 것 */
function autoMilestoneEvents(year, month0) {
  const out = [];
  const startDate = S.settings && S.settings.startDate;
  if (!startDate) return out;
  const prefix = `${year}-${String(month0 + 1).padStart(2, '0')}-`;
  const add = (ymd, ev) => {
    if (ymd && ymd.startsWith(prefix) && ymd >= startDate) out.push({ ...ev, date: ymd });
  };
  const sd = parseYMD(startDate);
  if (year >= sd.getFullYear()) {
    add(`${year}-${String(sd.getMonth() + 1).padStart(2, '0')}-${String(sd.getDate()).padStart(2, '0')}`, {
      type: 'milestone', icon: '💛', title: '처음 만난 날',
    });
  }
  for (const n of CAL_DAY_MILESTONES) {
    add(addDays(startDate, n - 1), { type: 'milestone', icon: '💝', title: `${n.toLocaleString('ko-KR')}일` });
  }
  for (const k of CAL_YEAR_MILESTONES) {
    add(addYearsYMD(startDate, k), { type: 'milestone', icon: '🎊', title: k === 1 ? '1주년' : `${k}주년` });
  }
  return out;
}

/** 한 달치 날짜별 이벤트 맵 (ymd → events[]) */
function getMonthEvents(year, month0) {
  const map = new Map();
  const push = (ymd, ev) => {
    if (!map.has(ymd)) map.set(ymd, []);
    map.get(ymd).push(ev);
  };
  const pad = (n) => String(n).padStart(2, '0');
  const ymdOfParts = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;

  // 1) 우리 일정 — 직접 추가한 일정 (매년 반복 포함)
  for (const a of S.anniversaries) {
    if (!a || !a.date) continue;
    const parts = String(a.date).split('-').map(Number);
    if (parts.length < 3 || !parts[1] || !parts[2]) continue;
    const [ay, am, ad] = parts;
    const yearly = a.yearly !== false;
    if (am !== month0 + 1) continue;
    if (!yearly && ay !== year) continue;
    push(ymdOfParts(year, am, ad), {
      type: 'schedule', icon: a.icon || '🎉', title: a.title || '일정', sub: a.memo || '', ann: a, yearly,
    });
  }

  // 2) 서로의 생일 (매년)
  for (const who of ['A', 'B']) {
    const b = parseBirthday(who === 'A' ? S.settings.birthdayA : S.settings.birthdayB);
    if (!b || b.month !== month0 + 1) continue;
    const name = who === 'A' ? S.settings.nameA : S.settings.nameB;
    push(ymdOfParts(year, b.month, b.day), {
      type: 'birthday', icon: '🎂', title: `${name} 생일`, sub: b.year ? `${b.year}년생` : '',
    });
  }

  // 3) 자동 기념일 (처음 만난 날 · 100일 · 주년)
  for (const ev of autoMilestoneEvents(year, month0)) push(ev.date, ev);

  return map;
}

function calEventHtml(ev) {
  if (ev.type === 'schedule') {
    const a = ev.ann;
    return `
      <div class="cal-event">
        <span class="cal-event-icon" aria-hidden="true">${esc(ev.icon)}</span>
        <div class="cal-event-main">
          <div class="cal-event-title">${esc(ev.title)}</div>
          <div class="cal-event-sub">${ev.yearly ? '매년 반복' : '이번 한 번'}${ev.sub ? ' · ' + esc(ev.sub) : ''}</div>
        </div>
        <span class="cal-event-tag tag-schedule">일정</span>
        <div class="list-actions">
          <button type="button" class="icon-btn xs" data-action="edit-anniversary" data-id="${esc(a.id)}" aria-label="일정 수정">${ICON.edit}</button>
          <button type="button" class="icon-btn xs" data-action="delete-anniversary" data-id="${esc(a.id)}" aria-label="일정 삭제">${ICON.trash}</button>
        </div>
      </div>`;
  }
  const tag = ev.type === 'birthday' ? '생일' : '기념일';
  return `
    <div class="cal-event cal-event-derived">
      <span class="cal-event-icon" aria-hidden="true">${esc(ev.icon)}</span>
      <div class="cal-event-main">
        <div class="cal-event-title">${esc(ev.title)}</div>
        ${ev.sub ? `<div class="cal-event-sub">${esc(ev.sub)}</div>` : ''}
      </div>
      <span class="cal-event-tag tag-${ev.type}">${tag}</span>
    </div>`;
}

function renderCalendarHtml(today) {
  const { y, m } = ensureCalendarState();
  const pad = (n) => String(n).padStart(2, '0');
  const prefix = `${y}-${pad(m + 1)}-`;
  const monthMap = getMonthEvents(y, m);
  const firstDow = new Date(y, m, 1).getDay();
  const total = new Date(y, m + 1, 0).getDate();
  const selected = S.calSelected && S.calSelected.startsWith(prefix) ? S.calSelected : null;

  const cells = [];
  for (let i = 0; i < firstDow; i++) cells.push('<span class="cal-blank" aria-hidden="true"></span>');
  for (let d = 1; d <= total; d++) {
    const ymd = `${prefix}${pad(d)}`;
    const evs = monthMap.get(ymd) || [];
    const types = CAL_DOT_ORDER.filter((t) => evs.some((e) => e.type === t));
    const dow = (firstDow + d - 1) % 7;
    const cls = [
      'cal-day',
      dow === 0 ? 'sun' : dow === 6 ? 'sat' : '',
      ymd === today ? 'today' : '',
      ymd === selected ? 'selected' : '',
      evs.length ? 'has-events' : '',
    ].filter(Boolean).join(' ');
    const label = `${m + 1}월 ${d}일 ${WEEKDAYS[dow]}요일${evs.length ? `, 일정 ${evs.length}개` : ''}`;
    cells.push(`
      <button type="button" class="${cls}" data-action="cal-select" data-date="${ymd}" aria-label="${label}" aria-pressed="${ymd === selected ? 'true' : 'false'}">
        <span class="cal-num">${d}</span>
        <span class="cal-dots" aria-hidden="true">${types.map((t) => `<i class="cal-dot dot-${t}"></i>`).join('')}</span>
      </button>`);
  }

  let detailHtml = '';
  if (selected) {
    const dObj = parseYMD(selected);
    const dow = dObj.getDay();
    const events = monthMap.get(selected) || [];
    detailHtml = `
      <div class="cal-detail">
        <div class="cal-detail-head">
          <div class="cal-detail-title">
            <span class="eyebrow">SELECTED DAY</span>
            <h4 class="cal-detail-date">${dObj.getMonth() + 1}월 ${dObj.getDate()}일 <span>(${WEEKDAYS[dow]})</span></h4>
          </div>
          <button type="button" class="btn btn-primary btn-xs cal-add-btn" data-action="add-anniversary-date" data-date="${selected}">${ICON.plus} 이 날짜에 일정 추가</button>
        </div>
        ${
          events.length
            ? `<div class="cal-event-list">${events.map((ev) => calEventHtml(ev)).join('')}</div>`
            : `<p class="cal-detail-empty">이 날에는 아직 일정이 없어요. 위 버튼으로 바로 추가해 보세요.</p>`
        }
      </div>`;
  }

  return `
    <div class="card cal-card">
      <div class="cal-top">
        <button type="button" class="cal-nav" data-action="cal-prev" aria-label="이전 달">${ICON.chevL}</button>
        <div class="cal-title-wrap">
          <span class="eyebrow">MONTHLY</span>
          <h3 class="cal-title">${y}년 ${m + 1}월</h3>
        </div>
        <div class="cal-top-right">
          <button type="button" class="cal-today-btn" data-action="cal-today">오늘</button>
          <button type="button" class="cal-nav" data-action="cal-next" aria-label="다음 달">${ICON.chevR}</button>
        </div>
      </div>
      <div class="cal-weekdays" aria-hidden="true">
        ${WEEKDAYS.map((w, i) => `<span class="${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}">${w}</span>`).join('')}
      </div>
      <div class="cal-grid" role="group" aria-label="${y}년 ${m + 1}월 달력">${cells.join('')}</div>
      <div class="cal-legend" aria-label="달력 표시 안내">
        <span><i class="cal-dot dot-schedule"></i>일정</span>
        <span><i class="cal-dot dot-birthday"></i>생일</span>
        <span><i class="cal-dot dot-milestone"></i>기념일</span>
      </div>
      ${detailHtml}
    </div>`;
}

function renderHome(root) {
  const today = todayYMD();
  const s = S.settings;
  const namesHtml = `${esc(s.nameA)} <span class="heart-inline">♥</span> ${esc(s.nameB)}`;
  const namesBtnHtml = `<button type="button" class="hero-names hero-names-btn" data-action="edit-names" aria-label="애칭·이름 수정" title="눌러서 애칭·이름 바꾸기">${namesHtml}<span class="hero-names-edit" aria-hidden="true">${ICON.edit}</span></button>`;

  const milestones = computeMilestones(s.startDate, today);
  const nextMs = milestones[0] || null;

  const squiggleHtml = `<svg class="hero-squiggle" viewBox="0 0 132 12" aria-hidden="true"><path d="M3 7 Q 11 1 19 7 T 35 7 T 51 7 T 67 7 T 83 7 T 99 7 T 115 7 T 129 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>`;

  /* ----- 히어로 ----- */
  let heroHtml = '';
  if (s.startDate) {
    const dayCount = diffDays(s.startDate, today) + 1;
    const started = dayCount >= 1;
    heroHtml = `
      <section class="hero-card">
        <div class="hero-blob" aria-hidden="true"></div>
        <div class="hero-main">
          <div class="hero-top">
            <div class="hero-top-left">
              <span class="eyebrow eyebrow-terracotta">OUR STORY</span>
              ${namesBtnHtml}
            </div>
            <button type="button" class="hero-edit" data-action="edit-start-date" aria-label="처음 만난 날 수정" title="처음 만난 날 수정">${ICON.edit}</button>
          </div>
          ${
            started
              ? `<p class="hero-label">함께한 지</p>
                 <p class="hero-count"><span class="hero-count-num">${dayCount.toLocaleString('ko-KR')}</span><span class="hero-count-unit">일</span></p>
                 ${squiggleHtml}
                 <p class="hero-since">${esc(fmtDateDot(s.startDate))}부터</p>`
              : `<p class="hero-label">우리의 시작까지</p>
                 <p class="hero-count"><span class="hero-count-num hero-count-dday">D-${diffDays(today, s.startDate)}</span></p>
                 ${squiggleHtml}
                 <p class="hero-since">${esc(fmtDateDot(s.startDate))}에 시작해요</p>`
          }
        </div>
        <div class="hero-side">
          ${
            nextMs
              ? `<div class="hero-next">
                   <span class="hero-next-label">다음 기념일</span>
                   <strong class="hero-next-title">${esc(nextMs.label)}</strong>
                   <span class="hero-next-dday">${ddayText(nextMs.daysLeft)}</span>
                 </div>`
              : ''
          }
          <div class="hero-sticker">${STICKER_SVG}</div>
        </div>
      </section>`;
  } else {
    heroHtml = `
      <section class="hero-card hero-empty">
        <div class="hero-blob" aria-hidden="true"></div>
        <div class="hero-main">
          <div class="hero-top">
            <div class="hero-top-left">
              <span class="eyebrow eyebrow-terracotta">OUR STORY</span>
              ${namesBtnHtml}
            </div>
          </div>
          <p class="hero-label">처음 만난 날을 알려 주세요</p>
          <p class="hero-empty-sub">그 날부터 함께한 날을 세어 드릴게요</p>
          <div class="hero-date-row">
            <input type="date" id="hero-start-date" class="hero-date-input" aria-label="처음 만난 날">
            <button type="button" class="hero-date-btn" data-action="quick-start-date">시작 <span class="btn-arrow" aria-hidden="true">→</span></button>
          </div>
        </div>
        <div class="hero-side hero-side-solo">
          <div class="hero-sticker">${STICKER_SVG}</div>
        </div>
      </section>`;
  }

  /* ----- 한눈에 보기 리본 (라벤더) ----- */
  const ribbonDay = (() => {
    if (!s.startDate) return '—';
    const n = diffDays(s.startDate, today) + 1;
    return n >= 1 ? `${n.toLocaleString('ko-KR')}일째` : `D-${diffDays(today, s.startDate)}`;
  })();
  const galleryCount = S.photos.filter((p) => p.source !== 'log').length;
  const ribbonItems = [
    { icon: ICON.ribHeart, label: '함께한 날', value: ribbonDay },
    { icon: ICON.ribCal, label: '우리 일정', value: `${S.anniversaries.length}개` },
    { icon: ICON.ribBook, label: '하루 기록', value: `${S.logs.length}개` },
    { icon: ICON.ribCam, label: '사진', value: `${galleryCount}장` },
  ];
  const ribbonHtml = `
    <section class="ribbon" aria-label="한눈에 보기">
      <div class="ribbon-inner">
        ${ribbonItems
          .map(
            (it) => `
          <div class="ribbon-item">
            <span class="ribbon-icon" aria-hidden="true">${it.icon}</span>
            <span class="ribbon-text"><strong>${it.label}</strong><span>${esc(it.value)}</span></span>
          </div>`
          )
          .join('')}
      </div>
    </section>`;

  /* ----- 생일 카드 ----- */
  const birthCard = (who, label, name, birthday) => {
    const info = birthdayInfo(birthday, today);
    const isToday = info && info.daysLeft === 0;
    const tone = who === 'A' ? 'tone-butter' : 'tone-lavender';
    return `
      <div class="card birth-card ${tone} ${isToday ? 'today' : ''}">
        <div class="birth-cover" aria-hidden="true">
          ${
            info
              ? `<span class="birth-cover-date">${String(info.month).padStart(2, '0')}<i>.</i>${String(info.day).padStart(2, '0')}</span>
                 <span class="birth-cover-emoji">${isToday ? '🎂' : '🎈'}</span>`
              : `<span class="birth-cover-emoji birth-cover-empty">🎂</span>`
          }
        </div>
        <div class="birth-body">
          <div class="birth-top">
            <span class="birth-label">${esc(label)}</span>
            <button type="button" class="icon-btn xs" data-action="edit-birthday" data-who="${who}" aria-label="${esc(label)} 수정">${ICON.edit}</button>
          </div>
          <button type="button" class="birth-name birth-name-btn" data-action="edit-names" data-who="${who}" aria-label="${esc(name)} 애칭·이름 수정" title="눌러서 애칭·이름 바꾸기">
            <span class="birth-name-text">${esc(name)}</span><span class="birth-name-edit" aria-hidden="true">${ICON.edit}</span>
          </button>
          ${
            info
              ? `<div class="birth-date">${info.month}월 ${info.day}일 ${info.year ? `<span class="birth-year">· ${info.year}년생</span>` : ''}</div>
                 <div class="birth-dday ${isToday ? 'today' : ''}">
                   ${isToday ? '🎂 오늘 생일!' : `<span class="dday-pill">${ddayText(info.daysLeft)}</span><span class="birth-dday-label">생일까지</span>`}
                 </div>`
              : `<p class="birth-empty">생일을 아직 몰라요</p>
                 <button type="button" class="btn btn-soft btn-xs" data-action="edit-birthday" data-who="${who}">입력하기</button>`
          }
        </div>
      </div>`;
  };

  /* ----- 다가오는 기념일 ----- */
  const milestoneTones = ['tone-butter', 'tone-lavender', 'tone-peach', 'tone-sage'];
  const milestonesHtml = milestones.length
    ? `
      <section class="section">
        <div class="section-head">
          <div class="section-heading">
            <span class="eyebrow">MILESTONES</span>
            <h2 class="section-title">다가오는 기념일</h2>
          </div>
        </div>
        <div class="milestone-grid">
          ${milestones
            .map(
              (m, i) => `
            <div class="card milestone-card ${milestoneTones[i % milestoneTones.length]} ${m.daysLeft === 0 ? 'today' : ''}">
              <span class="milestone-emoji" aria-hidden="true">${m.kind === 'year' ? '🎊' : '💝'}</span>
              <span class="milestone-label">${esc(m.label)}</span>
              <span class="milestone-date">${esc(fmtDateDot(m.date))}</span>
              <span class="dday-pill ${m.daysLeft === 0 ? 'today' : ''}">${ddayText(m.daysLeft)}</span>
            </div>`
            )
            .join('')}
        </div>
      </section>`
    : '';

  /* ----- 우리 일정 (달력 / 리스트) ----- */
  const custom = getCustomAnnouncementViews(today);
  const listHtml = custom.length
    ? `<div class="card list-card">
        ${custom
          .map(
            (a) => `
          <div class="list-row">
            <span class="list-emoji" aria-hidden="true">${esc(a.icon || '🎉')}</span>
            <div class="list-main">
              <div class="list-title">${esc(a.title)}</div>
              <div class="list-sub">${esc(fmtDateDot(a.occurrence))}${a.yearly ? ' · 매년' : ''}${a.memo ? ' · ' + esc(a.memo) : ''}</div>
            </div>
            <span class="dday-pill ${a.daysLeft === 0 ? 'today' : a.daysLeft < 0 ? 'past' : ''}">${ddayText(a.daysLeft)}</span>
            <div class="list-actions">
              <button type="button" class="icon-btn xs" data-action="edit-anniversary" data-id="${esc(a.id)}" aria-label="일정 수정">${ICON.edit}</button>
              <button type="button" class="icon-btn xs" data-action="delete-anniversary" data-id="${esc(a.id)}" aria-label="일정 삭제">${ICON.trash}</button>
            </div>
          </div>`
          )
          .join('')}
      </div>`
    : `<div class="card empty-mini">
        <span aria-hidden="true">🎈</span>
        <p>아직 등록한 일정이 없어요</p>
        <button type="button" class="btn btn-soft btn-sm" data-action="add-anniversary">첫 일정 추가하기</button>
      </div>`;

  const isCalendar = S.scheduleView !== 'list';
  const customHtml = `
    <section class="section" id="schedule-section">
      <div class="section-head">
        <div class="section-heading">
          <span class="eyebrow">OUR SCHEDULE</span>
          <h2 class="section-title">우리 일정</h2>
        </div>
        <div class="section-head-actions">
          <div class="segmented schedule-view-seg" role="group" aria-label="우리 일정 보기 방식">
            <button type="button" class="seg-btn ${isCalendar ? 'active' : ''}" data-action="schedule-view" data-value="calendar" aria-pressed="${isCalendar}">달력</button>
            <button type="button" class="seg-btn ${!isCalendar ? 'active' : ''}" data-action="schedule-view" data-value="list" aria-pressed="${!isCalendar}">리스트</button>
          </div>
          <button type="button" class="plus-fab" data-action="add-anniversary" aria-label="일정 추가" title="일정 추가">${ICON.plus}</button>
        </div>
      </div>
      ${isCalendar ? renderCalendarHtml(today) : listHtml}
    </section>`;

  /* ----- 아래쪽 에디토리얼 스플릿 블록 ----- */
  const splitHtml = `
    <section class="editorial-split" aria-label="우리 둘만의 페이지">
      <div class="split-terracotta">
        <span class="eyebrow eyebrow-light">EVERY DAY TOGETHER</span>
        <p class="split-headline">오늘도<br>함께 <span aria-hidden="true">♥</span></p>
        <svg class="split-squiggle" viewBox="0 0 96 10" aria-hidden="true"><path d="M2 6 Q 9 1 16 6 T 30 6 T 44 6 T 58 6 T 72 6 T 86 6 T 94 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>
      </div>
      <div class="split-lavender">
        <div class="split-smiley" aria-hidden="true">
          <svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="23" cy="27" r="2.6" fill="currentColor"/><circle cx="41" cy="27" r="2.6" fill="currentColor"/><path d="M21 39 Q 32 49 43 39" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>
        </div>
        <p class="split-names">${esc(s.nameA)} <span aria-hidden="true">♥</span> ${esc(s.nameB)}</p>
        <p class="split-sub">우리 둘만의 페이지</p>
      </div>
    </section>`;

  root.innerHTML = `
    ${heroHtml}
    ${ribbonHtml}
    <section class="section">
      <div class="section-head">
        <div class="section-heading">
          <span class="eyebrow">BIRTHDAYS</span>
          <h2 class="section-title">서로의 생일</h2>
        </div>
      </div>
      <div class="birth-grid">
        ${birthCard('A', `${s.nameA}의 생일`, s.nameA, s.birthdayA)}
        ${birthCard('B', `${s.nameB}의 생일`, s.nameB, s.birthdayB)}
      </div>
    </section>
    ${milestonesHtml}
    ${customHtml}
    ${splitHtml}
  `;
}

async function quickSetStartDate() {
  const input = $('#hero-start-date');
  const val = input ? input.value : '';
  if (!val) {
    toast('날짜를 먼저 골라 주세요');
    return;
  }
  const prev = S.settings;
  S.settings = { ...prev, startDate: val };
  try {
    await persistSettings();
    render();
    toast('우리의 시작일을 저장했어요 💕');
  } catch (err) {
    S.settings = prev;
    toast(err.message || '저장하지 못했어요');
  }
}

/* ---------- 시작일 / 생일 모달 ---------- */

function openStartDateModal() {
  openModal(
    `
    <div class="modal-overlay" data-overlay-close>
      <div class="modal-sheet modal-sm" role="dialog" aria-modal="true" aria-labelledby="start-modal-title">
        <div class="modal-handle"></div>
        <div class="modal-head">
          <h2 id="start-modal-title">처음 만난 날</h2>
          <button type="button" class="icon-btn" data-action="modal-close" aria-label="닫기">${ICON.close}</button>
        </div>
        <form id="start-form" class="form" novalidate>
          <label class="field"><span>우리가 함께하기 시작한 날</span><input type="date" id="start-date-input" value="${esc(S.settings.startDate)}" required></label>
          <p class="field-hint">이 날을 1일째로 세어 "함께한 지 N일"을 계산해요.</p>
          <div class="modal-actions">
            <button type="button" class="btn btn-soft" data-action="modal-close">취소</button>
            <button type="submit" class="btn btn-primary">저장</button>
          </div>
        </form>
      </div>
    </div>`,
    (root) => {
      root.querySelector('#start-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const val = root.querySelector('#start-date-input').value;
        if (!val) {
          toast('날짜를 골라 주세요');
          return;
        }
        const prev = S.settings;
        S.settings = { ...prev, startDate: val };
        try {
          await persistSettings();
          closeModal();
          render();
          toast('처음 만난 날을 저장했어요 💕');
        } catch (err) {
          S.settings = prev;
          toast(err.message || '저장하지 못했어요');
        }
      });
    }
  );
}

function birthdayInputHtml(prefix, value) {
  const b = parseBirthday(value) || { month: null, day: null, year: null };
  const monthOpts = ['<option value="">월</option>']
    .concat(Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}" ${b.month === i + 1 ? 'selected' : ''}>${i + 1}월</option>`))
    .join('');
  const dayCount = b.month ? daysInMonth(b.year || 2024, b.month) : 31;
  const dayOpts = ['<option value="">일</option>']
    .concat(Array.from({ length: dayCount }, (_, i) => `<option value="${i + 1}" ${b.day === i + 1 ? 'selected' : ''}>${i + 1}일</option>`))
    .join('');
  return `<div class="birthday-input" data-birthday="${esc(prefix)}">
    <select data-part="month" aria-label="생일 월">${monthOpts}</select>
    <select data-part="day" aria-label="생일 일">${dayOpts}</select>
    <input class="year-input" data-part="year" type="number" inputmode="numeric" min="1900" max="2100" placeholder="년(선택)" value="${b.year ? String(b.year) : ''}">
  </div>`;
}

function bindBirthdayInputs(root) {
  $$('.birthday-input', root).forEach((wrap) => {
    const monthSel = wrap.querySelector('[data-part="month"]');
    const daySel = wrap.querySelector('[data-part="day"]');
    monthSel.addEventListener('change', () => {
      const cur = daySel.value;
      const count = monthSel.value ? daysInMonth(2024, Number(monthSel.value)) : 31;
      daySel.innerHTML =
        '<option value="">일</option>' + Array.from({ length: count }, (_, i) => `<option value="${i + 1}">${i + 1}일</option>`).join('');
      if (cur && Number(cur) <= count) daySel.value = cur;
    });
  });
}

/** '' | 'incomplete' | 'invalid' | 'YYYY-MM-DD' | 'MM-DD' */
function readBirthdayInput(wrap) {
  if (!wrap) return '';
  const mRaw = wrap.querySelector('[data-part="month"]').value;
  const dRaw = wrap.querySelector('[data-part="day"]').value;
  const yRaw = wrap.querySelector('[data-part="year"]').value.trim();
  if (!mRaw && !dRaw) return '';
  if (!mRaw || !dRaw) return 'incomplete';
  const m = Number(mRaw);
  const d = Number(dRaw);
  if (!Number.isInteger(m) || !Number.isInteger(d) || m < 1 || m > 12 || d < 1 || d > 31) return 'invalid';
  let year = null;
  if (yRaw) {
    year = Number(yRaw);
    if (!Number.isInteger(year) || year < 1900 || year > 2100) return 'invalid';
  }
  return toBirthdayString(m, d, year);
}

function openBirthdayModal(who) {
  const isA = who !== 'B';
  const current = isA ? S.settings.birthdayA : S.settings.birthdayB;
  const personName = isA ? S.settings.nameA : S.settings.nameB;
  openModal(
    `
    <div class="modal-overlay" data-overlay-close>
      <div class="modal-sheet modal-sm" role="dialog" aria-modal="true" aria-labelledby="birth-modal-title">
        <div class="modal-handle"></div>
        <div class="modal-head">
          <h2 id="birth-modal-title">${esc(personName)}의 생일</h2>
          <button type="button" class="icon-btn" data-action="modal-close" aria-label="닫기">${ICON.close}</button>
        </div>
        <form id="birth-form" class="form" novalidate>
          <div class="field"><span>생일 (월·일)</span>${birthdayInputHtml('birth-edit', current)}</div>
          <p class="field-hint">출생연도는 몰라도 돼요. 비워 두면 월·일만으로 생일 D-day를 세어 드려요.</p>
          <div class="modal-actions">
            <button type="button" class="btn btn-soft" data-action="modal-close">취소</button>
            <button type="submit" class="btn btn-primary">저장</button>
          </div>
        </form>
      </div>
    </div>`,
    (root) => {
      bindBirthdayInputs(root);
      root.querySelector('#birth-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const val = readBirthdayInput(root.querySelector('.birthday-input'));
        if (val === 'incomplete') {
          toast('월과 일을 함께 골라 주세요');
          return;
        }
        if (val === 'invalid') {
          toast('출생연도는 4자리 숫자로 입력하거나 비워 주세요');
          return;
        }
        const prev = S.settings;
        S.settings = { ...prev, [isA ? 'birthdayA' : 'birthdayB']: val };
        try {
          await persistSettings();
          closeModal();
          render();
          toast('생일을 저장했어요 🎂');
        } catch (err) {
          S.settings = prev;
          toast(err.message || '저장하지 못했어요');
        }
      });
    }
  );
}

/* ---------- 애칭·이름 빠른 수정 모달 ---------- */

function openNamesModal(who) {
  const s = S.settings;
  const focusWho = who === 'B' ? 'B' : who === 'A' ? 'A' : '';
  openModal(
    `
    <div class="modal-overlay" data-overlay-close>
      <div class="modal-sheet modal-sm" role="dialog" aria-modal="true" aria-labelledby="names-modal-title">
        <div class="modal-handle"></div>
        <div class="modal-head">
          <h2 id="names-modal-title">애칭·이름 바꾸기</h2>
          <button type="button" class="icon-btn" data-action="modal-close" aria-label="닫기">${ICON.close}</button>
        </div>
        <form id="names-form" class="form" novalidate>
          <div class="field-grid">
            <label class="field"><span>내 애칭 / 이름</span><input type="text" id="quick-nameA" maxlength="12" value="${esc(s.nameA)}" placeholder="예: 애칭이나 이름" autocomplete="off" enterkeyhint="next"></label>
            <label class="field"><span>상대 애칭 / 이름</span><input type="text" id="quick-nameB" maxlength="12" value="${esc(s.nameB)}" placeholder="예: 상대 애칭이나 이름" autocomplete="off" enterkeyhint="done"></label>
          </div>
          <p class="field-hint">여기서 바꾸면 홈, 생일 카드, 하루 일과, 설정에 모두 바로 반영돼요.</p>
          <div class="modal-actions">
            <button type="button" class="btn btn-soft" data-action="modal-close">취소</button>
            <button type="submit" class="btn btn-primary" id="names-save-btn">저장</button>
          </div>
        </form>
      </div>
    </div>`,
    (root) => {
      const inputA = root.querySelector('#quick-nameA');
      const inputB = root.querySelector('#quick-nameB');
      const form = root.querySelector('#names-form');
      const saveBtn = root.querySelector('#names-save-btn');
      inputA.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          inputB.focus();
          inputB.select();
        }
      });
      const target = focusWho === 'B' ? inputB : inputA;
      try {
        target.focus();
        target.select();
      } catch (err) {
        /* ignore */
      }
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nameA = inputA.value.trim();
        const nameB = inputB.value.trim();
        if (!nameA || !nameB) {
          toast('애칭이나 이름을 둘 다 입력해 주세요');
          (nameA ? inputB : inputA).focus();
          return;
        }
        if (nameA === s.nameA && nameB === s.nameB) {
          closeModal();
          return;
        }
        const prev = S.settings;
        S.settings = { ...prev, nameA, nameB };
        if (saveBtn) saveBtn.disabled = true;
        try {
          await persistSettings();
          closeModal();
          updateBrand();
          render();
          toast('애칭을 저장했어요 💕');
        } catch (err) {
          S.settings = prev;
          if (saveBtn) saveBtn.disabled = false;
          toast(err.message || '저장하지 못했어요');
        }
      });
    }
  );
}

/* ---------- 일정 추가/수정 모달 ---------- */

function openAnniversaryModal(annId, presetDate) {
  const editing = annId ? S.anniversaries.find((a) => a.id === annId) : null;
  const draft = {
    icon: editing && editing.icon ? editing.icon : '🎉',
    yearly: editing ? editing.yearly !== false : true,
    date: editing ? editing.date : presetDate || todayYMD(),
  };
  openModal(
    `
    <div class="modal-overlay" data-overlay-close>
      <div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="ann-modal-title">
        <div class="modal-handle"></div>
        <div class="modal-head">
          <h2 id="ann-modal-title">${editing ? '일정 수정' : '일정 추가'}</h2>
          <button type="button" class="icon-btn" data-action="modal-close" aria-label="닫기">${ICON.close}</button>
        </div>
        <form id="ann-form" class="form" novalidate>
          <label class="field"><span>일정 이름</span><input type="text" id="ann-title" maxlength="30" placeholder="예: 첫 데이트, 우리의 여행" value="${esc(editing ? editing.title : '')}" required></label>
          <div class="field"><span>아이콘</span>
            <div class="emoji-grid" id="ann-icon-grid" role="group" aria-label="아이콘 선택">
              ${ANN_ICONS.map((ic) => `<button type="button" class="emoji-btn ${ic === draft.icon ? 'active' : ''}" data-icon="${ic}" aria-pressed="${ic === draft.icon}">${ic}</button>`).join('')}
            </div>
          </div>
          <label class="field"><span>날짜</span><input type="date" id="ann-date" value="${esc(draft.date)}" required></label>
          <div class="field"><span>반복</span>
            <div class="segmented" id="ann-yearly-seg" role="group" aria-label="반복 여부">
              <button type="button" class="seg-btn ${draft.yearly ? 'active' : ''}" data-yearly="1">매년 반복</button>
              <button type="button" class="seg-btn ${!draft.yearly ? 'active' : ''}" data-yearly="0">이번 한 번만</button>
            </div>
          </div>
          <label class="field"><span>메모 <em class="opt">(선택)</em></span><input type="text" id="ann-memo" maxlength="60" placeholder="짧은 메모" value="${esc(editing ? editing.memo || '' : '')}"></label>
          <div class="modal-actions">
            <button type="button" class="btn btn-soft" data-action="modal-close">취소</button>
            <button type="submit" class="btn btn-primary">${editing ? '수정 완료' : '추가하기'}</button>
          </div>
        </form>
      </div>
    </div>`,
    (root) => {
      const iconGrid = root.querySelector('#ann-icon-grid');
      iconGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('.emoji-btn');
        if (!btn) return;
        draft.icon = btn.dataset.icon;
        $$('.emoji-btn', iconGrid).forEach((b) => {
          const on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', on);
        });
      });
      const seg = root.querySelector('#ann-yearly-seg');
      seg.addEventListener('click', (e) => {
        const btn = e.target.closest('.seg-btn');
        if (!btn) return;
        draft.yearly = btn.dataset.yearly === '1';
        $$('.seg-btn', seg).forEach((b) => b.classList.toggle('active', b === btn));
      });
      root.querySelector('#ann-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = root.querySelector('#ann-title').value.trim();
        const date = root.querySelector('#ann-date').value;
        const memo = root.querySelector('#ann-memo').value.trim();
        if (!title) {
          toast('일정 이름을 입력해 주세요');
          return;
        }
        if (!date) {
          toast('날짜를 골라 주세요');
          return;
        }
        const now = new Date().toISOString();
        const ann = {
          id: editing ? editing.id : genId(),
          title,
          date,
          yearly: draft.yearly,
          icon: draft.icon,
          memo,
          createdAt: editing ? editing.createdAt || now : now,
        };
        const btn = e.submitter || root.querySelector('#ann-form button[type="submit"]');
        if (btn) btn.disabled = true;
        try {
          await storage.saveAnniversary(ann);
          const i = S.anniversaries.findIndex((a) => a.id === ann.id);
          if (i >= 0) S.anniversaries[i] = ann;
          else S.anniversaries.push(ann);
          if (S.scheduleView === 'calendar' && ann.date) {
            const parts = String(ann.date).split('-').map(Number);
            if (parts.length >= 3 && parts[0] && parts[1]) {
              S.calInit = true;
              S.calYear = parts[0];
              S.calMonth = parts[1] - 1;
              S.calSelected = ann.date;
            }
          }
          closeModal();
          render();
          toast(editing ? '일정을 수정했어요' : '일정을 추가했어요 🎉');
        } catch (err) {
          if (btn) btn.disabled = false;
          toast(err.message || '저장하지 못했어요');
        }
      });
    }
  );
}

/* ============================================================
 * 하루 일과
 * ============================================================ */

function getFilteredLogs() {
  const { author, mood, date } = S.logFilters;
  return [...S.logs]
    .filter((l) => author === 'all' || l.author === author)
    .filter((l) => mood === 'all' || l.mood === mood)
    .filter((l) => !date || l.date === date)
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });
}

function renderLog(root) {
  const f = S.logFilters;
  const { nameA, nameB } = S.settings;
  const filtered = getFilteredLogs();
  const hasAny = S.logs.length > 0;
  const isFiltered = f.author !== 'all' || f.mood !== 'all' || !!f.date;

  const logCards = filtered
    .map((l) => {
      const photos = S.photos
        .filter((p) => p.source === 'log' && p.logId === l.id)
        .sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
      const authorName = l.author === 'B' ? nameB : nameA;
      return `
        <article class="card log-card">
          <header class="log-head">
            <span class="log-date">${esc(fmtDateNice(l.date))}</span>
            <div class="log-head-right">
              <span class="author-chip ${l.author === 'B' ? 'b' : 'a'}">${esc(authorName)}</span>
              <button type="button" class="icon-btn xs" data-action="edit-log" data-id="${esc(l.id)}" aria-label="기록 수정">${ICON.edit}</button>
              <button type="button" class="icon-btn xs" data-action="delete-log" data-id="${esc(l.id)}" aria-label="기록 삭제">${ICON.trash}</button>
            </div>
          </header>
          <div class="log-main">
            <span class="log-mood" aria-hidden="true">${esc(l.mood || '💬')}</span>
            <div class="log-content">
              ${l.title ? `<h3 class="log-title">${esc(l.title)}</h3>` : ''}
              ${l.memo ? `<p class="log-memo">${esc(l.memo)}</p>` : ''}
            </div>
          </div>
          ${
            photos.length
              ? `<div class="log-photos">${photos
                  .map(
                    (p) => `
                  <button type="button" class="log-photo" data-action="open-lightbox" data-context="log" data-log="${esc(l.id)}" data-id="${esc(p.id)}" aria-label="사진 크게 보기">
                    <img data-photo-id="${esc(p.id)}" alt="${esc(p.caption || '사진')}" loading="lazy">
                  </button>`
                  )
                  .join('')}</div>`
              : ''
          }
        </article>`;
    })
    .join('');

  root.innerHTML = `
    <div class="view-head">
      <div>
        <h1 class="view-title">하루 일과</h1>
        <p class="view-sub">${S.logs.length ? `지금까지 ${S.logs.length}개의 기록` : '둘의 하루를 차곡차곡 기록해요'}</p>
      </div>
      <button type="button" class="btn btn-primary btn-sm" data-action="open-log-modal">${ICON.plus} 오늘 기록</button>
    </div>
    ${
      hasAny
        ? `<div class="filter-bar">
            <div class="chip-row" role="group" aria-label="작성자 필터">
              <button type="button" class="chip ${f.author === 'all' ? 'active' : ''}" data-action="filter-author" data-value="all">전체</button>
              <button type="button" class="chip ${f.author === 'A' ? 'active' : ''}" data-action="filter-author" data-value="A">${esc(nameA)}</button>
              <button type="button" class="chip ${f.author === 'B' ? 'active' : ''}" data-action="filter-author" data-value="B">${esc(nameB)}</button>
            </div>
            <div class="filter-row">
              <label class="filter-date"><span class="filter-date-label">날짜</span><input type="date" id="log-date-filter" value="${esc(f.date)}" aria-label="날짜로 찾기"></label>
              ${f.date ? '<button type="button" class="date-clear" data-action="filter-reset">초기화</button>' : ''}
            </div>
            <div class="chip-row" role="group" aria-label="기분 필터">
              <button type="button" class="chip ${f.mood === 'all' ? 'active' : ''}" data-action="filter-mood" data-value="all">기분 전체</button>
              ${MOODS.map((m) => `<button type="button" class="chip ${f.mood === m ? 'active' : ''}" data-action="filter-mood" data-value="${m}" aria-label="기분 ${m}">${m}</button>`).join('')}
            </div>
          </div>`
        : ''
    }
    ${
      filtered.length
        ? `<div class="log-list">${logCards}</div>`
        : hasAny
        ? `<div class="empty-state">
             <div class="empty-emoji">🔍</div>
             <h2 class="empty-title">조건에 맞는 기록이 없어요</h2>
             <p class="empty-text">필터를 바꾸거나 초기화해 보세요.</p>
             ${isFiltered ? '<button type="button" class="btn btn-soft" data-action="filter-reset">필터 초기화</button>' : ''}
           </div>`
        : `<div class="empty-state">
             <div class="empty-emoji">📝</div>
             <h2 class="empty-title">아직 기록이 없어요</h2>
             <p class="empty-text">오늘 하루 어땠나요? 첫 기록을 남겨 보세요.</p>
             <button type="button" class="btn btn-primary" data-action="open-log-modal">첫 기록 쓰기</button>
           </div>`
    }
  `;

  const dateInput = root.querySelector('#log-date-filter');
  if (dateInput) {
    dateInput.addEventListener('change', () => {
      S.logFilters.date = dateInput.value || '';
      render();
    });
  }
}

function openLogModal(logId) {
  const editing = logId ? S.logs.find((l) => l.id === logId) : null;
  const logPhotos = editing
    ? S.photos
        .filter((p) => p.source === 'log' && p.logId === editing.id)
        .sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')))
    : [];

  const draft = {
    editingId: editing ? editing.id : null,
    author: editing ? editing.author : 'A',
    mood: editing ? editing.mood || '😊' : '😊',
    existingPhotos: logPhotos.map((p) => p.id),
    removedIds: new Set(),
    newPhotos: [], // { key, blob, url, width, height }
    previewUrls: [],
  };
  activeLogDraft = draft;

  const { nameA, nameB } = S.settings;
  const today = todayYMD();

  openModal(
    `
    <div class="modal-overlay" data-overlay-close>
      <div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="log-modal-title">
        <div class="modal-handle"></div>
        <div class="modal-head">
          <h2 id="log-modal-title">${editing ? '기록 수정' : '새 기록 쓰기'}</h2>
          <button type="button" class="icon-btn" data-action="modal-close" aria-label="닫기">${ICON.close}</button>
        </div>
        <form id="log-form" class="form" novalidate>
          <div class="field-grid">
            <label class="field"><span>날짜</span><input type="date" id="log-date" value="${esc(editing ? editing.date : today)}" required></label>
            <div class="field"><span>누가 썼나요?</span>
              <div class="segmented" id="log-author-seg" role="group" aria-label="작성자">
                <button type="button" class="seg-btn ${draft.author === 'A' ? 'active' : ''}" data-author="A">${esc(nameA)}</button>
                <button type="button" class="seg-btn ${draft.author === 'B' ? 'active' : ''}" data-author="B">${esc(nameB)}</button>
              </div>
            </div>
          </div>
          <div class="field"><span>오늘 기분</span>
            <div class="emoji-grid" id="log-mood-grid" role="group" aria-label="기분 선택">
              ${MOODS.map((m) => `<button type="button" class="emoji-btn ${m === draft.mood ? 'active' : ''}" data-mood="${m}" aria-label="기분 ${m}" aria-pressed="${m === draft.mood}">${m}</button>`).join('')}
            </div>
          </div>
          <label class="field"><span>제목 <em class="opt">(선택)</em></span><input type="text" id="log-title" maxlength="60" placeholder="예: 첫 눈 오던 날" value="${esc(editing ? editing.title || '' : '')}"></label>
          <label class="field"><span>내용</span><textarea id="log-memo" rows="4" maxlength="2000" placeholder="오늘 있었던 일을 적어 주세요">${esc(editing ? editing.memo || '' : '')}</textarea></label>
          <div class="field">
            <span>사진 <em class="opt">(선택)</em></span>
            <div class="photo-picker" id="log-photo-list"></div>
            <input type="file" id="log-photo-input" accept="image/*" multiple hidden>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-soft" data-action="modal-close">취소</button>
            <button type="submit" class="btn btn-primary" id="log-save-btn">${editing ? '수정 완료' : '저장하기'}</button>
          </div>
        </form>
      </div>
    </div>`,
    (root) => {
      const seg = root.querySelector('#log-author-seg');
      seg.addEventListener('click', (e) => {
        const btn = e.target.closest('.seg-btn');
        if (!btn) return;
        draft.author = btn.dataset.author;
        $$('.seg-btn', seg).forEach((b) => b.classList.toggle('active', b === btn));
      });

      const moodGrid = root.querySelector('#log-mood-grid');
      moodGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('.emoji-btn');
        if (!btn) return;
        draft.mood = btn.dataset.mood;
        $$('.emoji-btn', moodGrid).forEach((b) => {
          const on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', on);
        });
      });

      const dateInput = root.querySelector('#log-date');
      dateInput.addEventListener('change', () => {
        if (!dateInput.value) dateInput.value = today;
      });

      const fileInput = root.querySelector('#log-photo-input');
      fileInput.addEventListener('change', async () => {
        const files = [...fileInput.files];
        fileInput.value = '';
        if (!files.length) return;
        for (const f of files) {
          try {
            const { blob, width, height } = await compressImage(f);
            const url = URL.createObjectURL(blob);
            draft.previewUrls.push(url);
            draft.newPhotos.push({ key: genId(), blob, url, width, height });
          } catch (err) {
            toast(err.message || '이 사진은 불러올 수 없어요');
          }
        }
        renderLogPhotoPicker(root);
      });

      renderLogPhotoPicker(root);
      root.querySelector('#log-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await submitLogForm(root, draft);
      });

      return () => {
        draft.previewUrls.forEach((u) => {
          try {
            URL.revokeObjectURL(u);
          } catch (err) {
            /* ignore */
          }
        });
        if (activeLogDraft === draft) activeLogDraft = null;
      };
    }
  );
}

function renderLogPhotoPicker(root) {
  const draft = activeLogDraft;
  const list = root.querySelector('#log-photo-list');
  if (!draft || !list) return;

  const existing = draft.existingPhotos
    .filter((pid) => !draft.removedIds.has(pid))
    .map((pid) => S.photos.find((p) => p.id === pid))
    .filter(Boolean);

  list.innerHTML =
    existing
      .map(
        (p) => `
      <div class="pick-thumb">
        <img class="pick-img" data-photo-id="${esc(p.id)}" alt="">
        <button type="button" class="pick-remove" data-remove-kind="existing" data-id="${esc(p.id)}" aria-label="사진 빼기">✕</button>
      </div>`
      )
      .join('') +
    draft.newPhotos
      .map(
        (np) => `
      <div class="pick-thumb">
        <img src="${np.url}" alt="">
        <button type="button" class="pick-remove" data-remove-kind="new" data-key="${esc(np.key)}" aria-label="사진 빼기">✕</button>
      </div>`
      )
      .join('') +
    `<button type="button" class="pick-add" id="log-photo-add" aria-label="사진 추가"><span class="pick-add-plus">＋</span><span>사진</span></button>`;

  $$('img.pick-img[data-photo-id]', list).forEach((img) => {
    storage
      .getPhotoURL(img.dataset.photoId)
      .then((url) => {
        if (url) img.src = url;
      })
      .catch(() => {});
  });

  const addBtn = list.querySelector('#log-photo-add');
  if (addBtn) addBtn.addEventListener('click', () => root.querySelector('#log-photo-input').click());

  $$('.pick-remove', list).forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.removeKind === 'existing') {
        draft.removedIds.add(btn.dataset.id);
      } else {
        const i = draft.newPhotos.findIndex((n) => n.key === btn.dataset.key);
        if (i >= 0) {
          const [removed] = draft.newPhotos.splice(i, 1);
          try {
            URL.revokeObjectURL(removed.url);
          } catch (err) {
            /* ignore */
          }
          draft.previewUrls = draft.previewUrls.filter((u) => u !== removed.url);
        }
      }
      renderLogPhotoPicker(root);
    });
  });
}

async function submitLogForm(root, draft) {
  const date = root.querySelector('#log-date').value || todayYMD();
  const title = root.querySelector('#log-title').value.trim();
  const memo = root.querySelector('#log-memo').value.trim();
  const remainingExisting = draft.existingPhotos.filter((pid) => !draft.removedIds.has(pid));

  if (!title && !memo && !draft.newPhotos.length && !remainingExisting.length) {
    toast('내용을 적거나 사진을 한 장 추가해 주세요');
    return;
  }

  const btn = root.querySelector('#log-save-btn');
  if (btn) {
    btn.disabled = true;
    btn.textContent = '저장 중...';
  }

  try {
    const editingId = draft.editingId;
    const existing = editingId ? S.logs.find((l) => l.id === editingId) : null;
    const now = new Date().toISOString();
    const logId = editingId || genId();
    const log = {
      id: logId,
      date,
      author: draft.author === 'B' ? 'B' : 'A',
      mood: draft.mood || '',
      title,
      memo,
      createdAt: existing ? existing.createdAt || now : now,
      updatedAt: now,
    };

    await storage.saveLog(log);

    // 빼기로 한 기존 사진 삭제
    for (const pid of [...draft.removedIds]) {
      await storage.deletePhoto(pid);
    }
    S.photos = S.photos.filter((p) => !draft.removedIds.has(p.id));

    // 새 사진 업로드
    for (const np of draft.newPhotos) {
      const photoRecord = {
        id: np.key,
        caption: '',
        date,
        tag: '',
        source: 'log',
        logId,
        width: np.width,
        height: np.height,
        createdAt: now,
      };
      const saved = await storage.savePhoto(photoRecord, np.blob);
      S.photos.push({ ...photoRecord, ...(saved && typeof saved === 'object' ? saved : {}) });
    }

    const idx = S.logs.findIndex((l) => l.id === logId);
    if (idx >= 0) S.logs[idx] = log;
    else S.logs.push(log);

    closeModal();
    render();
    toast(editingId ? '기록을 수정했어요 💕' : '기록을 저장했어요 💕');
  } catch (err) {
    console.error(err);
    if (btn) {
      btn.disabled = false;
      btn.textContent = draft.editingId ? '수정 완료' : '저장하기';
    }
    toast(err.message || '저장하지 못했어요. 다시 시도해 주세요.');
  }
}

async function handleDeleteLog(id) {
  const log = S.logs.find((l) => l.id === id);
  if (!log) return;
  const photoCount = S.photos.filter((p) => p.source === 'log' && p.logId === id).length;
  const ok = await showConfirm({
    title: '기록을 삭제할까요?',
    message: photoCount
      ? `이 기록에 첨부된 사진 ${photoCount}장도 함께 삭제돼요. 되돌릴 수 없어요.`
      : '삭제한 기록은 되돌릴 수 없어요.',
    confirmText: '삭제',
  });
  if (!ok) return;
  try {
    await storage.deleteLog(id);
    S.logs = S.logs.filter((l) => l.id !== id);
    S.photos = S.photos.filter((p) => !(p.source === 'log' && p.logId === id));
    render();
    toast('기록을 삭제했어요');
  } catch (err) {
    toast(err.message || '삭제하지 못했어요');
  }
}

/* ============================================================
 * 사진첩
 * ============================================================ */

function getGalleryTags() {
  const set = new Set();
  for (const p of S.photos) {
    if (p.source !== 'log' && p.tag) set.add(p.tag);
  }
  return [...set].sort((a, b) => a.localeCompare(b, 'ko'));
}

function getFilteredGalleryPhotos() {
  const tag = S.galleryTag;
  return S.photos
    .filter((p) => p.source !== 'log')
    .filter((p) => tag === 'all' || p.tag === tag)
    .sort((a, b) => {
      const da = a.date || String(a.createdAt || '').slice(0, 10);
      const db = b.date || String(b.createdAt || '').slice(0, 10);
      if (da !== db) return db.localeCompare(da);
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });
}

function renderGallery(root) {
  const allGallery = S.photos.filter((p) => p.source !== 'log');
  const tags = getGalleryTags();
  if (S.galleryTag !== 'all' && !tags.includes(S.galleryTag)) S.galleryTag = 'all';
  const photos = getFilteredGalleryPhotos();

  root.innerHTML = `
    <div class="view-head">
      <div>
        <h1 class="view-title">사진첩</h1>
        <p class="view-sub">${allGallery.length ? `${allGallery.length}장의 사진` : '둘의 추억을 모아요'}</p>
      </div>
      <button type="button" class="btn btn-primary btn-sm" data-action="open-photo-modal">${ICON.plus} 사진 추가</button>
    </div>
    ${
      tags.length
        ? `<div class="chip-row" style="margin-bottom:14px" role="group" aria-label="태그 필터">
            <button type="button" class="chip ${S.galleryTag === 'all' ? 'active' : ''}" data-action="filter-tag" data-value="all">전체</button>
            ${tags.map((t) => `<button type="button" class="chip ${S.galleryTag === t ? 'active' : ''}" data-action="filter-tag" data-value="${esc(t)}">#${esc(t)}</button>`).join('')}
          </div>`
        : ''
    }
    ${
      photos.length
        ? `<div class="gallery-grid">
            ${photos
              .map(
                (p) => `
              <button type="button" class="gallery-tile" data-action="open-lightbox" data-context="gallery" data-id="${esc(p.id)}" aria-label="${esc(p.caption || '사진')} 크게 보기">
                <img data-photo-id="${esc(p.id)}" alt="${esc(p.caption || '사진')}" loading="lazy">
                ${p.tag ? `<span class="tile-tag">#${esc(p.tag)}</span>` : ''}
              </button>`
              )
              .join('')}
          </div>`
        : allGallery.length
        ? `<div class="empty-state">
             <div class="empty-emoji">🏷️</div>
             <h2 class="empty-title">이 태그의 사진이 없어요</h2>
             <p class="empty-text">다른 태그를 골라 보세요.</p>
             <button type="button" class="btn btn-soft" data-action="filter-tag" data-value="all">전체 보기</button>
           </div>`
        : `<div class="empty-state">
             <div class="empty-emoji">📷</div>
             <h2 class="empty-title">아직 사진이 없어요</h2>
             <p class="empty-text">함께 찍은 사진을 올려 우리만의 사진첩을 채워 보세요.</p>
             <button type="button" class="btn btn-primary" data-action="open-photo-modal">첫 사진 추가하기</button>
           </div>`
    }
  `;
}

function openPhotoUploadModal() {
  const draft = { items: [], previewUrls: [], date: todayYMD(), tag: '' };
  activePhotoDraft = draft;
  const tags = getGalleryTags();

  openModal(
    `
    <div class="modal-overlay" data-overlay-close>
      <div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="photo-modal-title">
        <div class="modal-handle"></div>
        <div class="modal-head">
          <h2 id="photo-modal-title">사진 추가</h2>
          <button type="button" class="icon-btn" data-action="modal-close" aria-label="닫기">${ICON.close}</button>
        </div>
        <form id="photo-form" class="form" novalidate>
          <input type="file" id="photo-input" accept="image/*" multiple hidden>
          <button type="button" class="upload-btn" id="photo-pick-btn">
            <span class="upload-icon" aria-hidden="true">📷</span>
            <strong>사진 고르기</strong>
            <span class="upload-hint">휴대폰 사진첩이나 PC에서 여러 장 한 번에 고를 수 있어요</span>
          </button>
          <div class="upload-list" id="upload-list"></div>
          <div class="field-grid">
            <label class="field"><span>날짜</span><input type="date" id="photo-date" value="${draft.date}"></label>
            <label class="field"><span>태그 <em class="opt">(선택)</em></span><input type="text" id="photo-tag" maxlength="16" list="photo-tag-list" placeholder="예: 데이트, 여행"></label>
          </div>
          <datalist id="photo-tag-list">${tags.map((t) => `<option value="${esc(t)}"></option>`).join('')}</datalist>
          <p class="field-hint">사진은 올리기 전에 자동으로 가볍게 줄여서(최대 1440px, JPEG) 저장해요.</p>
          <div class="modal-actions">
            <button type="button" class="btn btn-soft" data-action="modal-close">취소</button>
            <button type="submit" class="btn btn-primary" id="photo-save-btn">추가하기</button>
          </div>
        </form>
      </div>
    </div>`,
    (root) => {
      const fileInput = root.querySelector('#photo-input');
      const pickBtn = root.querySelector('#photo-pick-btn');
      pickBtn.addEventListener('click', () => fileInput.click());

      fileInput.addEventListener('change', async () => {
        const files = [...fileInput.files];
        fileInput.value = '';
        if (!files.length) return;
        for (const f of files) {
          try {
            const { blob, width, height } = await compressImage(f);
            const url = URL.createObjectURL(blob);
            draft.previewUrls.push(url);
            draft.items.push({ key: genId(), blob, url, width, height, caption: '' });
          } catch (err) {
            toast(err.message || '이 사진은 불러올 수 없어요');
          }
        }
        renderUploadList(root);
        updatePhotoSaveBtn(root);
      });

      root.querySelector('#photo-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await submitPhotoUpload(root, draft);
      });

      return () => {
        draft.previewUrls.forEach((u) => {
          try {
            URL.revokeObjectURL(u);
          } catch (err) {
            /* ignore */
          }
        });
        if (activePhotoDraft === draft) activePhotoDraft = null;
      };
    }
  );
}

function updatePhotoSaveBtn(root) {
  const btn = root.querySelector('#photo-save-btn');
  if (!btn) return;
  const n = activePhotoDraft ? activePhotoDraft.items.length : 0;
  btn.textContent = n ? `${n}장 추가하기` : '추가하기';
}

function renderUploadList(root) {
  const draft = activePhotoDraft;
  const list = root.querySelector('#upload-list');
  if (!draft || !list) return;
  list.innerHTML = draft.items
    .map(
      (it) => `
      <div class="upload-item">
        <img src="${it.url}" alt="">
        <input type="text" class="upload-caption" data-key="${esc(it.key)}" maxlength="80" placeholder="사진 설명 (선택)" value="${esc(it.caption || '')}">
        <button type="button" class="pick-remove" data-remove-key="${esc(it.key)}" aria-label="이 사진 빼기">✕</button>
      </div>`
    )
    .join('');
  $$('.upload-caption', list).forEach((inp) => {
    inp.addEventListener('input', () => {
      const item = draft.items.find((x) => x.key === inp.dataset.key);
      if (item) item.caption = inp.value;
    });
  });
  $$('[data-remove-key]', list).forEach((btn) => {
    btn.addEventListener('click', () => {
      const i = draft.items.findIndex((x) => x.key === btn.dataset.removeKey);
      if (i >= 0) {
        const [removed] = draft.items.splice(i, 1);
        try {
          URL.revokeObjectURL(removed.url);
        } catch (err) {
          /* ignore */
        }
        draft.previewUrls = draft.previewUrls.filter((u) => u !== removed.url);
      }
      renderUploadList(root);
      updatePhotoSaveBtn(root);
    });
  });
}

async function submitPhotoUpload(root, draft) {
  if (!draft.items.length) {
    toast('사진을 먼저 골라 주세요');
    return;
  }
  const date = root.querySelector('#photo-date').value || todayYMD();
  const tag = root.querySelector('#photo-tag').value.trim().replace(/^#+/, '').slice(0, 16);
  const btn = root.querySelector('#photo-save-btn');
  if (btn) {
    btn.disabled = true;
    btn.textContent = '올리는 중...';
  }

  const now = new Date().toISOString();
  let added = 0;
  let lastErr = null;

  for (const it of [...draft.items]) {
    try {
      const photo = {
        id: it.key,
        caption: String(it.caption || '').trim(),
        date,
        tag,
        source: 'gallery',
        logId: null,
        width: it.width,
        height: it.height,
        createdAt: now,
      };
      const saved = await storage.savePhoto(photo, it.blob);
      S.photos.push({ ...photo, ...(saved && typeof saved === 'object' ? saved : {}) });
      const idx = draft.items.indexOf(it);
      if (idx >= 0) draft.items.splice(idx, 1);
      draft.previewUrls = draft.previewUrls.filter((u) => u !== it.url);
      try {
        URL.revokeObjectURL(it.url);
      } catch (err) {
        /* ignore */
      }
      added += 1;
    } catch (err) {
      lastErr = err;
      break;
    }
  }

  if (lastErr) {
    if (btn) btn.disabled = false;
    updatePhotoSaveBtn(root);
    renderUploadList(root);
    if (added > 0) {
      render();
      toast(`${added}장은 올렸어요. 나머지는 다시 시도해 주세요.`);
    } else {
      toast(lastErr.message || '사진을 올리지 못했어요');
    }
    if (!draft.items.length) {
      closeModal();
      render();
    }
    return;
  }

  closeModal();
  render();
  toast(`${added}장의 사진을 추가했어요 🎉`);
}

/* ---------- 사진 크게 보기 (라이트박스) ---------- */

function openLightbox(context, photoId, logId) {
  let ids;
  if (context === 'log' && logId) {
    ids = S.photos
      .filter((p) => p.source === 'log' && p.logId === logId)
      .sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')))
      .map((p) => p.id);
  } else {
    ids = getFilteredGalleryPhotos().map((p) => p.id);
  }
  if (!ids.length) return;
  let index = ids.indexOf(photoId);
  if (index < 0) {
    ids = [photoId];
    index = 0;
  }
  S.lightbox = { ids, index, context };
  document.body.classList.add('lightbox-open');
  renderLightbox();
}

function closeLightbox() {
  S.lightbox = null;
  const root = $('#lightbox-root');
  if (root) root.innerHTML = '';
  document.body.classList.remove('lightbox-open');
}

function stepLightbox(delta) {
  if (!S.lightbox) return;
  const n = S.lightbox.ids.length;
  if (n <= 1) return;
  S.lightbox.index = (S.lightbox.index + delta + n) % n;
  renderLightbox();
}

async function renderLightbox() {
  const lb = S.lightbox;
  const root = $('#lightbox-root');
  if (!root) return;
  if (!lb) {
    root.innerHTML = '';
    document.body.classList.remove('lightbox-open');
    return;
  }
  const photo = S.photos.find((p) => p.id === lb.ids[lb.index]);
  if (!photo) {
    closeLightbox();
    return;
  }
  const metaParts = [];
  if (photo.date) metaParts.push(fmtDateDot(photo.date));
  if (photo.tag) metaParts.push(`#${photo.tag}`);

  root.innerHTML = `
    <div class="lightbox" role="dialog" aria-modal="true" aria-label="사진 보기">
      <div class="lb-top">
        <span class="lb-counter">${lb.index + 1} / ${lb.ids.length}</span>
        <button type="button" class="lb-icon-btn" data-action="lb-close" aria-label="닫기">${ICON.close}</button>
      </div>
      <div class="lb-stage" id="lb-stage">
        <img id="lb-img" alt="${esc(photo.caption || '사진')}">
        ${lb.ids.length > 1 ? `<button type="button" class="lb-nav lb-prev" data-action="lb-prev" aria-label="이전 사진">‹</button>
        <button type="button" class="lb-nav lb-next" data-action="lb-next" aria-label="다음 사진">›</button>` : ''}
      </div>
      <div class="lb-bottom">
        <div class="lb-info">
          ${photo.caption ? `<p class="lb-caption">${esc(photo.caption)}</p>` : ''}
          ${metaParts.length ? `<p class="lb-meta">${esc(metaParts.join(' · '))}</p>` : ''}
        </div>
        <button type="button" class="lb-delete" data-action="lb-delete" aria-label="사진 삭제">${ICON.trash}<span>삭제</span></button>
      </div>
    </div>`;

  const img = root.querySelector('#lb-img');
  if (img) {
    try {
      const url = await storage.getPhotoURL(photo.id);
      if (url && S.lightbox === lb) img.src = url;
    } catch (err) {
      /* ignore */
    }
  }

  const stage = root.querySelector('#lb-stage');
  if (stage) {
    let sx = 0;
    let sy = 0;
    stage.addEventListener(
      'touchstart',
      (e) => {
        const t = e.changedTouches[0];
        sx = t.clientX;
        sy = t.clientY;
      },
      { passive: true }
    );
    stage.addEventListener(
      'touchend',
      (e) => {
        const t = e.changedTouches[0];
        const dx = t.clientX - sx;
        const dy = t.clientY - sy;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
          stepLightbox(dx < 0 ? 1 : -1);
        }
      },
      { passive: true }
    );
  }
}

async function handleDeleteLightboxPhoto() {
  const lb = S.lightbox;
  if (!lb) return;
  const pid = lb.ids[lb.index];
  const photo = S.photos.find((p) => p.id === pid);
  if (!photo) return;
  const ok = await showConfirm({
    title: '이 사진을 삭제할까요?',
    message: photo.source === 'log' ? '일과 기록에 첨부된 사진이에요. 사진만 지워지고 기록은 남아요.' : '삭제한 사진은 되돌릴 수 없어요.',
    confirmText: '삭제',
  });
  if (!ok) return;
  try {
    await storage.deletePhoto(pid);
    S.photos = S.photos.filter((p) => p.id !== pid);
    lb.ids = lb.ids.filter((x) => x !== pid);
    if (!lb.ids.length) {
      closeLightbox();
    } else {
      lb.index = Math.min(lb.index, lb.ids.length - 1);
      renderLightbox();
    }
    render();
    toast('사진을 삭제했어요');
  } catch (err) {
    toast(err.message || '삭제하지 못했어요');
  }
}

/* ============================================================
 * 설정 화면
 * ============================================================ */

function renderSettings(root) {
  const s = S.settings;
  const cloud = storage.mode === 'cloud';
  const eff = getEffectiveConfig();
  const override = hasStoredRemoteConfig();
  const galleryCount = S.photos.filter((p) => p.source !== 'log').length;

  root.innerHTML = `
    <div class="view-head">
      <div>
        <h1 class="view-title">설정</h1>
        <p class="view-sub">우리 사이트를 내 마음대로</p>
      </div>
    </div>
    <div class="stack">
      <section class="card">
        <h2 class="card-title">💗 우리 정보</h2>
        <form id="settings-form" class="form" novalidate>
          <div class="field-grid">
            <label class="field"><span>내 애칭 / 이름</span><input type="text" id="set-nameA" maxlength="12" value="${esc(s.nameA)}" placeholder="예: 애칭이나 이름"></label>
            <label class="field"><span>상대 애칭 / 이름</span><input type="text" id="set-nameB" maxlength="12" value="${esc(s.nameB)}" placeholder="예: 상대 애칭이나 이름"></label>
          </div>
          <p class="field-hint">여기에 넣은 애칭·이름이 홈, 생일 카드, 하루 일과에 모두 보여요.</p>
          <label class="field"><span>처음 만난 날 <em class="opt">(디데이 기준)</em></span><input type="date" id="set-startDate" value="${esc(s.startDate)}"></label>
          <div class="field-grid">
            <div class="field"><span>내 생일</span>${birthdayInputHtml('set-birthdayA', s.birthdayA)}</div>
            <div class="field"><span>상대 생일</span>${birthdayInputHtml('set-birthdayB', s.birthdayB)}</div>
          </div>
          <p class="field-hint">생일은 월·일만 골라도 돼요. 출생연도는 선택이에요.</p>
          <div class="form-actions"><button class="btn btn-primary btn-block" type="submit">저장하기</button></div>
        </form>
      </section>

      <section class="card">
        <h2 class="card-title">${cloud ? '☁️ 저장 방식' : '📱 저장 방식'}</h2>
        <div class="status-row"><span class="status-pill ${cloud ? 'ok' : 'local'}">${cloud ? 'Supabase 클라우드 연결됨' : '이 기기에만 저장 (미리보기 모드)'}</span></div>
        ${
          cloud
            ? `<p class="setting-desc">둘의 기록과 사진이 Supabase에 저장돼요. 다른 기기에서 같은 주소로 들어와도 똑같이 보여요.</p>
               <p class="field-hint" style="margin-top:6px">연결 주소: ${esc(eff.supabaseUrl)}</p>
               <div class="setting-actions">
                 <button type="button" class="btn btn-soft btn-sm" data-action="sync-now">지금 동기화</button>
                 ${override ? '<button type="button" class="btn btn-ghost btn-sm" data-action="clear-remote-config">이 기기에서 연결 정보 지우기</button>' : ''}
               </div>`
            : `<p class="setting-desc">지금은 이 브라우저(기기)에만 저장돼요. 사진도 이 기기에 남아요.<br>둘이 같은 주소에서 함께 보려면 Supabase를 연결해 주세요 — 방법은 <strong>DEPLOY.md</strong>에 적어 두었어요.</p>
               <details class="connect-details">
                 <summary>Supabase 연결 정보 직접 넣기</summary>
                 <div class="connect-form">
                   <label class="field"><span>Project URL</span><input type="text" id="remote-url" placeholder="https://xxxx.supabase.co" value="${esc(override?.supabaseUrl || CONFIG.supabaseUrl || '')}" autocomplete="off"></label>
                   <label class="field"><span>anon public key</span><input type="text" id="remote-key" placeholder="eyJhbGciOi..." value="${esc(override?.supabaseAnonKey || CONFIG.supabaseAnonKey || '')}" autocomplete="off"></label>
                   <button type="button" class="btn btn-primary btn-sm" data-action="save-remote-config">연결하기</button>
                   <p class="field-hint">config.js 파일에 붙여넣어도 똑같이 연결돼요.</p>
                 </div>
               </details>`
        }
      </section>

      <section class="card">
        <h2 class="card-title">🔒 잠금 (비밀번호)</h2>
        ${
          s.passcodeEnabled
            ? `<div class="status-row"><span class="status-pill ok">잠금 사용 중</span></div>
               <p class="setting-desc">사이트를 열 때 숫자 비밀번호를 물어봐요. 페이지를 새로고침하면 다시 잠겨요.</p>
               <div class="setting-actions">
                 <button type="button" class="btn btn-soft btn-sm" data-action="toggle-passcode">비밀번호 변경</button>
                 <button type="button" class="btn btn-ghost btn-sm" data-action="disable-passcode">잠금 끄기</button>
               </div>`
            : `<p class="setting-desc">사이트에 들어올 때 간단한 숫자 비밀번호를 물어봐요. 가족이나 친구가 폰을 잠깐 볼 때 사진이 바로 보이지 않게 해 줘요.</p>
               <div class="setting-actions">
                 <button type="button" class="btn btn-soft btn-sm" data-action="toggle-passcode">잠금 켜기</button>
               </div>`
        }
        <p class="field-hint" style="margin-top:10px">잠금은 화면을 가리는 용도예요. 서버에 저장된 데이터 자체를 암호화하지는 않아요. 비밀번호를 잊으면 되돌릴 수 없으니 꼭 기억해 주세요.</p>
      </section>

      <section class="card about-card">
        <h2 class="card-title">✨ 우리 페이지</h2>
        <div class="stat-grid">
          <div class="stat"><strong>${S.logs.length}</strong><span>일과 기록</span></div>
          <div class="stat"><strong>${galleryCount}</strong><span>사진</span></div>
          <div class="stat"><strong>${S.anniversaries.length}</strong><span>일정</span></div>
        </div>
        <p class="about-note">${esc(s.nameA)} ♥ ${esc(s.nameB)} · 우리 둘만의 페이지</p>
      </section>
    </div>`;

  bindBirthdayInputs(root);
  root.querySelector('#settings-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const nameA = root.querySelector('#set-nameA').value.trim();
    const nameB = root.querySelector('#set-nameB').value.trim();
    if (!nameA || !nameB) {
      toast('애칭이나 이름을 둘 다 입력해 주세요');
      return;
    }
    const bA = readBirthdayInput(root.querySelector('[data-birthday="set-birthdayA"]'));
    const bB = readBirthdayInput(root.querySelector('[data-birthday="set-birthdayB"]'));
    if (bA === 'incomplete' || bB === 'incomplete') {
      toast('생일은 월과 일을 함께 골라 주세요');
      return;
    }
    if (bA === 'invalid' || bB === 'invalid') {
      toast('출생연도는 4자리 숫자로 입력하거나 비워 주세요');
      return;
    }
    const prev = S.settings;
    S.settings = {
      ...prev,
      nameA,
      nameB,
      startDate: root.querySelector('#set-startDate').value || '',
      birthdayA: bA,
      birthdayB: bB,
    };
    try {
      await persistSettings();
      updateBrand();
      render();
      toast('설정을 저장했어요 💕');
    } catch (err) {
      S.settings = prev;
      toast(err.message || '저장하지 못했어요');
    }
  });
}

async function handleSaveRemoteConfig() {
  const urlEl = document.querySelector('#remote-url');
  const keyEl = document.querySelector('#remote-key');
  const url = (urlEl ? urlEl.value : '').trim().replace(/\/+$/, '');
  const key = (keyEl ? keyEl.value : '').trim();
  if (!/^https:\/\/\S+$/i.test(url)) {
    toast('Supabase Project URL(https://xxxx.supabase.co)을 넣어 주세요');
    return;
  }
  if (key.length < 20) {
    toast('anon public key를 정확히 붙여넣어 주세요');
    return;
  }
  try {
    setStoredRemoteConfig(url, key);
  } catch (err) {
    toast('연결 정보를 저장하지 못했어요');
    return;
  }
  toast('연결 정보를 저장했어요. 새로고침할게요!');
  setTimeout(() => location.reload(), 600);
}

async function handleSyncNow() {
  try {
    await loadData();
    updateBrand();
    render();
    toast('최신 내용으로 맞췄어요');
  } catch (err) {
    toast(err.message || '동기화하지 못했어요');
  }
}

/* ---------- 잠금 설정 모달 ---------- */

function openPasscodeModal(mode) {
  const needsCurrent = mode !== 'set';
  const titles = { set: '잠금 켜기', change: '비밀번호 변경', disable: '잠금 끄기' };
  openModal(
    `
    <div class="modal-overlay" data-overlay-close>
      <div class="modal-sheet modal-sm" role="dialog" aria-modal="true" aria-labelledby="pc-modal-title">
        <div class="modal-handle"></div>
        <div class="modal-head">
          <h2 id="pc-modal-title">${titles[mode]}</h2>
          <button type="button" class="icon-btn" data-action="modal-close" aria-label="닫기">${ICON.close}</button>
        </div>
        <form id="passcode-form" class="form" novalidate>
          ${needsCurrent ? '<label class="field"><span>현재 비밀번호</span><input type="password" id="pc-current" inputmode="numeric" maxlength="8" autocomplete="off" required></label>' : ''}
          ${
            mode !== 'disable'
              ? `<label class="field"><span>새 비밀번호 <em class="opt">(숫자 4~8자리)</em></span><input type="password" id="pc-new" inputmode="numeric" maxlength="8" autocomplete="new-password" required></label>
                 <label class="field"><span>새 비밀번호 한 번 더</span><input type="password" id="pc-confirm" inputmode="numeric" maxlength="8" autocomplete="new-password" required></label>`
              : ''
          }
          <p class="field-hint">${mode === 'disable' ? '잠금을 끄면 사이트를 열 때 비밀번호를 묻지 않아요.' : '비밀번호를 잊으면 사이트에 들어갈 수 없어요. 꼭 기억해 주세요.'}</p>
          <p class="form-error" id="pc-error" role="alert"></p>
          <div class="modal-actions">
            <button type="button" class="btn btn-soft" data-action="modal-close">취소</button>
            <button type="submit" class="btn btn-primary">${mode === 'disable' ? '잠금 끄기' : mode === 'change' ? '변경하기' : '켜기'}</button>
          </div>
        </form>
      </div>
    </div>`,
    (root) => {
      const errEl = root.querySelector('#pc-error');
      $$('input[type="password"]', root).forEach((inp) => {
        inp.addEventListener('input', () => {
          inp.value = inp.value.replace(/\D/g, '').slice(0, 8);
        });
      });
      root.querySelector('#passcode-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        errEl.textContent = '';
        if (needsCurrent) {
          const cur = root.querySelector('#pc-current').value.trim();
          const ok = await verifyPasscode(cur, S.settings.passcodeHash, S.settings.passcodeSalt);
          if (!ok) {
            errEl.textContent = '현재 비밀번호가 맞지 않아요.';
            return;
          }
        }
        if (mode === 'disable') {
          const prev = S.settings;
          S.settings = { ...prev, passcodeEnabled: false, passcodeHash: '', passcodeSalt: '' };
          try {
            await persistSettings();
            closeModal();
            render();
            toast('잠금을 껐어요');
          } catch (err) {
            S.settings = prev;
            errEl.textContent = err.message || '저장하지 못했어요.';
          }
          return;
        }
        const code1 = root.querySelector('#pc-new').value.trim();
        const code2 = root.querySelector('#pc-confirm').value.trim();
        if (!/^\d{4,8}$/.test(code1)) {
          errEl.textContent = '숫자 4~8자리로 정해 주세요.';
          return;
        }
        if (code1 !== code2) {
          errEl.textContent = '두 비밀번호가 달라요. 다시 입력해 주세요.';
          return;
        }
        const salt = randomHex(16);
        const hash = await hashPasscode(code1, salt);
        const prev = S.settings;
        S.settings = { ...prev, passcodeEnabled: true, passcodeHash: hash, passcodeSalt: salt };
        try {
          await persistSettings();
          closeModal();
          render();
          toast(mode === 'set' ? '잠금을 켰어요 🔒' : '비밀번호를 바꿨어요 🔒');
        } catch (err) {
          S.settings = prev;
          errEl.textContent = err.message || '저장하지 못했어요.';
        }
      });
    }
  );
}

/* ---------- 잠금 화면 ---------- */

function showLockScreen() {
  S.unlocked = false;
  const shell = $('#app-shell');
  const lock = $('#lock-screen');
  if (shell) shell.hidden = true;
  if (!lock) return;
  lock.hidden = false;
  const { nameA, nameB } = S.settings;
  lock.innerHTML = `
    <div class="lock-card">
      <div class="lock-heart" aria-hidden="true">💗</div>
      <h1 class="lock-title">${esc(nameA)} ♥ ${esc(nameB)}</h1>
      <p class="lock-sub">우리끼리 쓰는 비밀번호를 입력해 주세요</p>
      <form id="lock-form" novalidate>
        <input type="password" id="lock-code" inputmode="numeric" autocomplete="current-password" maxlength="8" placeholder="••••" aria-label="비밀번호">
        <button class="btn btn-primary btn-block" type="submit">잠금 풀기</button>
        <p class="lock-error" id="lock-error" role="alert" aria-live="polite"></p>
      </form>
    </div>`;

  const form = lock.querySelector('#lock-form');
  const codeInput = lock.querySelector('#lock-code');
  codeInput.addEventListener('input', () => {
    codeInput.value = codeInput.value.replace(/\D/g, '').slice(0, 8);
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = lock.querySelector('#lock-error');
    const code = codeInput.value.trim();
    if (!code) {
      errEl.textContent = '비밀번호를 입력해 주세요.';
      return;
    }
    let ok = false;
    try {
      ok = await verifyPasscode(code, S.settings.passcodeHash, S.settings.passcodeSalt);
    } catch (err) {
      ok = false;
    }
    if (ok) {
      S.unlocked = true;
      lock.hidden = true;
      lock.innerHTML = '';
      showApp();
    } else {
      errEl.textContent = '비밀번호가 맞지 않아요. 다시 입력해 주세요.';
      const card = lock.querySelector('.lock-card');
      card.classList.remove('shake');
      void card.offsetWidth;
      card.classList.add('shake');
      codeInput.value = '';
      codeInput.focus();
    }
  });
  setTimeout(() => {
    try {
      codeInput.focus();
    } catch (err) {
      /* ignore */
    }
  }, 50);
}

/* ============================================================
 * 전역 이벤트
 * ============================================================ */

function bindGlobalEvents() {
  document.addEventListener('click', async (e) => {
    // 모달 바깥(어두운 배경) 클릭 → 닫기
    const ov = e.target.closest('[data-overlay-close]');
    if (ov && e.target === ov) {
      closeModal();
      return;
    }
    // 라이트박스 배경(사진 바깥) 클릭 → 닫기
    if (e.target && e.target.id === 'lb-stage') {
      closeLightbox();
      return;
    }

    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    const id = el.dataset.id || '';
    const value = el.dataset.value || '';

    try {
      switch (action) {
        case 'nav':
          navigate(el.dataset.view);
          break;
        case 'open-settings':
          navigate('settings');
          break;
        case 'dismiss-banner':
          try {
            sessionStorage.setItem('couple-banner-dismissed', '1');
          } catch (err) {
            /* ignore */
          }
          renderPreviewBanner();
          break;
        case 'retry-init':
          location.reload();
          break;
        case 'force-local':
          clearStoredRemoteConfig();
          location.reload();
          break;

        /* 홈 */
        case 'quick-start-date':
          await quickSetStartDate();
          break;
        case 'edit-start-date':
          openStartDateModal();
          break;
        case 'edit-names':
          openNamesModal(el.dataset.who || '');
          break;
        case 'edit-birthday':
          openBirthdayModal(el.dataset.who || 'A');
          break;
        case 'add-anniversary':
          openAnniversaryModal();
          break;
        case 'add-anniversary-date':
          openAnniversaryModal(null, el.dataset.date || '');
          break;
        case 'edit-anniversary':
          openAnniversaryModal(id);
          break;
        case 'schedule-view':
          S.scheduleView = value === 'list' ? 'list' : 'calendar';
          render();
          break;
        case 'cal-prev':
          calMoveMonth(-1);
          render();
          break;
        case 'cal-next':
          calMoveMonth(1);
          render();
          break;
        case 'cal-today':
          calGoToday();
          render();
          break;
        case 'cal-select':
          if (el.dataset.date) S.calSelected = el.dataset.date;
          render();
          break;
        case 'delete-anniversary': {
          const ann = S.anniversaries.find((a) => a.id === id);
          if (!ann) break;
          const ok = await showConfirm({
            title: '일정을 삭제할까요?',
            message: `"${ann.title}" 일정을 지울게요.`,
            confirmText: '삭제',
          });
          if (!ok) break;
          await storage.deleteAnniversary(id);
          S.anniversaries = S.anniversaries.filter((a) => a.id !== id);
          render();
          toast('일정을 삭제했어요');
          break;
        }

        /* 일과 */
        case 'open-log-modal':
          openLogModal(id || null);
          break;
        case 'edit-log':
          openLogModal(id);
          break;
        case 'delete-log':
          await handleDeleteLog(id);
          break;
        case 'filter-author':
          S.logFilters.author = value || 'all';
          render();
          break;
        case 'filter-mood':
          S.logFilters.mood = value || 'all';
          render();
          break;
        case 'filter-reset':
          S.logFilters = { author: 'all', mood: 'all', date: '' };
          render();
          break;

        /* 사진첩 */
        case 'open-photo-modal':
          openPhotoUploadModal();
          break;
        case 'filter-tag':
          S.galleryTag = value || 'all';
          render();
          break;
        case 'open-lightbox':
          openLightbox(el.dataset.context || 'gallery', id, el.dataset.log || '');
          break;

        /* 라이트박스 */
        case 'lb-close':
          closeLightbox();
          break;
        case 'lb-prev':
          stepLightbox(-1);
          break;
        case 'lb-next':
          stepLightbox(1);
          break;
        case 'lb-delete':
          await handleDeleteLightboxPhoto();
          break;

        /* 설정 */
        case 'toggle-passcode':
          openPasscodeModal(S.settings.passcodeEnabled ? 'change' : 'set');
          break;
        case 'disable-passcode':
          openPasscodeModal('disable');
          break;
        case 'save-remote-config':
          await handleSaveRemoteConfig();
          break;
        case 'clear-remote-config': {
          const ok = await showConfirm({
            title: '연결 정보를 지울까요?',
            message: '이 기기에서만 Supabase 연결을 해제하고 미리보기 모드로 열어요.',
            confirmText: '지우기',
          });
          if (!ok) break;
          clearStoredRemoteConfig();
          location.reload();
          break;
        }
        case 'sync-now':
          await handleSyncNow();
          break;

        case 'modal-close':
          closeModal();
          break;

        default:
          break;
      }
    } catch (err) {
      console.error(err);
      toast(err && err.message ? err.message : '문제가 생겼어요. 다시 시도해 주세요.');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (S.lightbox) {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') stepLightbox(-1);
      else if (e.key === 'ArrowRight') stepLightbox(1);
      return;
    }
    if (e.key === 'Escape' && $('#modal-root') && $('#modal-root').innerHTML) {
      closeModal();
    }
  });

  window.addEventListener('popstate', () => {
    S.view = getViewFromHash();
    render();
    window.scrollTo({ top: 0 });
  });
}

/* ============================================================
 * 시작!
 * ============================================================ */

async function boot() {
  bindGlobalEvents();
  storage = createStorage();
  try {
    await storage.init();
    await loadData();
  } catch (err) {
    console.error(err);
    renderFatal(err);
    return;
  }

  S.view = getViewFromHash();
  try {
    history.replaceState({ view: S.view }, '', '#' + S.view);
  } catch (err) {
    /* ignore */
  }
  updateBrand();

  if (S.settings.passcodeEnabled) {
    showLockScreen();
  } else {
    S.unlocked = true;
    showApp();
  }
}

boot().catch((err) => {
  console.error(err);
  renderFatal(err);
});
