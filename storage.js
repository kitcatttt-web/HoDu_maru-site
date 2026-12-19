/**
 * 💕 커플 사이트 · 저장소 어댑터 (storage.js)
 * ------------------------------------------------------------
 * 같은 앱 코드가 아래 두 저장소 중 하나를 골라 쓰도록 감싼 계층이에요.
 *
 *  · local  : IndexedDB (이 브라우저/기기에만 저장 — 미리보기 모드)
 *  · cloud  : Supabase REST(PostgREST) + Storage (둘이 함께 사용)
 *
 * 앱(app.js)은 아래 공통 메서드만 사용합니다.
 *   await storage.init()
 *   await storage.loadAll()            → { settings, anniversaries, logs, photos }
 *   await storage.saveSettings(settings)
 *   await storage.saveAnniversary(ann) / deleteAnniversary(id)
 *   await storage.saveLog(log)         / deleteLog(id)   (첨부 사진까지 함께 삭제)
 *   await storage.savePhoto(photo, blob) / deletePhoto(id)
 *   await storage.getPhotoURL(photoId) → 사진을 화면에 보여 줄 URL
 *   storage.mode                       → 'local' | 'cloud'
 */

import { getEffectiveConfig, isCloudConfig } from './config.js?v=20261219-2';

export function genId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

/* ============================================================
 * 1) 로컬 저장소 (IndexedDB)
 * ============================================================ */

const DB_NAME = 'couple-site-db';
const DB_VERSION = 1;
const STORES = ['settings', 'anniversaries', 'logs', 'photos', 'blobs'];

function openCoupleDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('이 브라우저에서는 로컬 저장소(IndexedDB)를 사용할 수 없어요. 최신 브라우저로 열어 주세요.'));
      return;
    }
    let req;
    try {
      req = indexedDB.open(DB_NAME, DB_VERSION);
    } catch (err) {
      reject(new Error('로컬 저장소를 열지 못했어요: ' + (err?.message || err)));
      return;
    }
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'key' });
      if (!db.objectStoreNames.contains('anniversaries')) db.createObjectStore('anniversaries', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('logs')) db.createObjectStore('logs', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('photos')) db.createObjectStore('photos', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('blobs')) db.createObjectStore('blobs', { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('로컬 저장소를 열지 못했어요.'));
    req.onblocked = () => reject(new Error('다른 탭에서 이 사이트를 열고 있어요. 그 탭을 닫고 새로고침해 주세요.'));
  });
}

function idbGetAll(db, store) {
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(store, 'readonly');
      const req = tx.objectStore(store).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error || new Error('데이터를 읽지 못했어요.'));
    } catch (err) {
      reject(err);
    }
  });
}

function idbGet(db, store, key) {
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(store, 'readonly');
      const req = tx.objectStore(store).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error || new Error('데이터를 읽지 못했어요.'));
    } catch (err) {
      reject(err);
    }
  });
}

function idbPut(db, store, value) {
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).put(value);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('저장하지 못했어요.'));
      tx.onabort = () => reject(tx.error || new Error('저장이 중단됐어요. (저장 공간이 부족할 수 있어요)'));
    } catch (err) {
      reject(err);
    }
  });
}

function idbDelete(db, store, key) {
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).delete(key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('삭제하지 못했어요.'));
      tx.onabort = () => reject(tx.error || new Error('삭제가 중단됐어요.'));
    } catch (err) {
      reject(err);
    }
  });
}

class LocalStorageAdapter {
  constructor() {
    this.mode = 'local';
    this.db = null;
    this.urlCache = new Map(); // photoId → objectURL
    this.photoMap = new Map(); // photoId → photo metadata
  }

  async init() {
    this.db = await openCoupleDB();
  }

  async loadAll() {
    const [settingsRows, anniversaries, logs, photos] = await Promise.all([
      idbGetAll(this.db, 'settings'),
      idbGetAll(this.db, 'anniversaries'),
      idbGetAll(this.db, 'logs'),
      idbGetAll(this.db, 'photos'),
    ]);
    const settingsRow = settingsRows.find((r) => r && r.key === 'main') || settingsRows[0] || null;
    this.photoMap = new Map(photos.map((p) => [p.id, p]));
    return {
      settings: settingsRow ? settingsRow.value : null,
      anniversaries,
      logs,
      photos,
    };
  }

  async saveSettings(settings) {
    await idbPut(this.db, 'settings', { key: 'main', value: settings });
  }

  async saveAnniversary(ann) {
    await idbPut(this.db, 'anniversaries', ann);
    return ann;
  }

  async deleteAnniversary(id) {
    await idbDelete(this.db, 'anniversaries', id);
  }

  async saveLog(log) {
    await idbPut(this.db, 'logs', log);
    return log;
  }

  async deleteLog(id) {
    await idbDelete(this.db, 'logs', id);
    const photos = [...this.photoMap.values()].filter((p) => p.source === 'log' && p.logId === id);
    for (const p of photos) {
      await this.deletePhoto(p.id);
    }
  }

  async savePhoto(photo, blob) {
    if (blob) {
      await idbPut(this.db, 'blobs', { id: photo.id, blob });
    }
    await idbPut(this.db, 'photos', photo);
    this.photoMap.set(photo.id, photo);
    // 메타데이터만 바뀐 경우를 대비해 기존 objectURL은 그대로 두어도 유효하지만,
    // blob이 새로 들어왔다면 새 URL을 만들도록 캐시를 비웁니다.
    if (blob && this.urlCache.has(photo.id)) {
      URL.revokeObjectURL(this.urlCache.get(photo.id));
      this.urlCache.delete(photo.id);
    }
    return photo;
  }

  async deletePhoto(id) {
    await idbDelete(this.db, 'photos', id);
    await idbDelete(this.db, 'blobs', id);
    this.photoMap.delete(id);
    if (this.urlCache.has(id)) {
      URL.revokeObjectURL(this.urlCache.get(id));
      this.urlCache.delete(id);
    }
  }

  async getPhotoURL(photoId) {
    if (this.urlCache.has(photoId)) return this.urlCache.get(photoId);
    const row = await idbGet(this.db, 'blobs', photoId);
    if (!row || !row.blob) return '';
    const url = URL.createObjectURL(row.blob);
    this.urlCache.set(photoId, url);
    return url;
  }

  async refresh() {
    return this.loadAll();
  }
}

/* ============================================================
 * 2) 클라우드 저장소 (Supabase REST + Storage)
 * ============================================================ */

class SupabaseStorageAdapter {
  constructor(cfg) {
    this.mode = 'cloud';
    this.url = String(cfg.supabaseUrl || '').trim().replace(/\/+$/, '');
    this.key = String(cfg.supabaseAnonKey || '').trim();
    this.bucket = cfg.photoBucket || 'couple-photos';
    this.coupleId = cfg.coupleId || 'main';
    this.photoMap = new Map();
  }

  authHeaders(extra = {}) {
    return {
      apikey: this.key,
      Authorization: `Bearer ${this.key}`,
      ...extra,
    };
  }

  async describeError(res, label) {
    let detail = '';
    try {
      const text = await res.text();
      if (text) {
        try {
          const json = JSON.parse(text);
          detail = json.message || json.error_description || json.error || text;
          if (json.hint) detail += ` (${json.hint})`;
        } catch (err) {
          detail = text;
        }
      }
    } catch (err) {
      /* ignore */
    }
    let msg = `${label}에 실패했어요 (${res.status})`;
    if (detail) msg += `: ${detail}`;
    const lower = String(detail).toLowerCase();
    if (
      lower.includes('does not exist') ||
      lower.includes('could not find the table') ||
      lower.includes('schema cache')
    ) {
      msg += ' — Supabase SQL Editor에서 supabase-schema.sql을 실행했는지 확인해 주세요.';
    }
    return new Error(msg);
  }

  async rest(path, opts = {}) {
    const { method = 'GET', body, headers = {} } = opts;
    let res;
    try {
      res = await fetch(this.url + path, {
        method,
        headers: this.authHeaders(headers),
        body,
      });
    } catch (err) {
      throw new Error('인터넷에 연결하지 못했어요. 연결을 확인하고 다시 시도해 주세요.');
    }
    if (!res.ok) {
      throw await this.describeError(res, '데이터 요청');
    }
    if (res.status === 204) return null;
    const text = await res.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch (err) {
      return null;
    }
  }

  async upsert(table, row) {
    const result = await this.rest(`/rest/v1/${table}?on_conflict=id`, {
      method: 'POST',
      headers: {
        Prefer: 'resolution=merge-duplicates,return=representation',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(row),
    });
    return Array.isArray(result) ? result[0] : result;
  }

  async init() {
    // 첫 loadAll() 에서 실제 연결을 확인합니다.
    if (!this.url || !this.key) throw new Error('Supabase 연결 정보가 없어요.');
  }

  async loadAll() {
    const [settingsRows, annRows, logRows, photoRows] = await Promise.all([
      this.rest(`/rest/v1/couple_settings?id=eq.${encodeURIComponent(this.coupleId)}&select=*`),
      this.rest(`/rest/v1/anniversaries?select=*&order=created_at.asc`),
      this.rest(`/rest/v1/daily_logs?select=*&order=date.desc,created_at.desc`),
      this.rest(`/rest/v1/photos?select=*&order=created_at.desc`),
    ]);

    const settingsRow = Array.isArray(settingsRows) ? settingsRows[0] : null;
    const anniversaries = (annRows || []).map((r) => ({
      id: r.id,
      title: r.title || '',
      date: r.date || '',
      yearly: r.yearly !== false,
      icon: r.icon || '',
      memo: r.memo || '',
      createdAt: r.created_at || '',
    }));
    const logs = (logRows || []).map((r) => ({
      id: r.id,
      date: r.date || '',
      author: r.author === 'B' ? 'B' : 'A',
      mood: r.mood || '',
      title: r.title || '',
      memo: r.memo || '',
      createdAt: r.created_at || '',
      updatedAt: r.updated_at || r.created_at || '',
    }));
    const photos = (photoRows || []).map((r) => ({
      id: r.id,
      caption: r.caption || '',
      date: r.taken_date || '',
      tag: r.tag || '',
      source: r.source === 'log' ? 'log' : 'gallery',
      logId: r.log_id || null,
      width: r.width || 0,
      height: r.height || 0,
      storagePath: r.storage_path || '',
      createdAt: r.created_at || '',
    }));

    this.photoMap = new Map(photos.map((p) => [p.id, p]));
    return {
      settings: settingsRow ? settingsRow.data : null,
      anniversaries,
      logs,
      photos,
    };
  }

  async saveSettings(settings) {
    await this.upsert('couple_settings', {
      id: this.coupleId,
      data: settings,
      updated_at: new Date().toISOString(),
    });
  }

  async saveAnniversary(ann) {
    const row = {
      id: ann.id,
      title: ann.title,
      date: ann.date,
      yearly: ann.yearly !== false,
      icon: ann.icon || '',
      memo: ann.memo || '',
      created_at: ann.createdAt || new Date().toISOString(),
    };
    await this.upsert('anniversaries', row);
    return ann;
  }

  async deleteAnniversary(id) {
    await this.rest(`/rest/v1/anniversaries?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Prefer: 'return=minimal' },
    });
  }

  async saveLog(log) {
    const row = {
      id: log.id,
      date: log.date,
      author: log.author,
      mood: log.mood || '',
      title: log.title || '',
      memo: log.memo || '',
      created_at: log.createdAt || new Date().toISOString(),
      updated_at: log.updatedAt || new Date().toISOString(),
    };
    await this.upsert('daily_logs', row);
    return log;
  }

  async deleteLog(id) {
    const photos = [...this.photoMap.values()].filter((p) => p.source === 'log' && p.logId === id);
    for (const p of photos) {
      await this.deletePhoto(p.id);
    }
    await this.rest(`/rest/v1/daily_logs?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Prefer: 'return=minimal' },
    });
  }

  encodedPath(storagePath) {
    return String(storagePath || '')
      .split('/')
      .map((seg) => encodeURIComponent(seg))
      .join('/');
  }

  async savePhoto(photo, blob) {
    let storagePath = photo.storagePath || '';
    if (blob) {
      storagePath = storagePath || `photos/${photo.id}.jpg`;
      let res;
      try {
        res = await fetch(`${this.url}/storage/v1/object/${encodeURIComponent(this.bucket)}/${this.encodedPath(storagePath)}`, {
          method: 'POST',
          headers: this.authHeaders({
            'Content-Type': blob.type || 'image/jpeg',
            'x-upsert': 'true',
            'cache-control': '31536000',
          }),
          body: blob,
        });
      } catch (err) {
        throw new Error('사진을 올리지 못했어요. 인터넷 연결을 확인해 주세요.');
      }
      if (!res.ok) {
        const err = await this.describeError(res, '사진 업로드');
        err.message += ' — Storage 버킷(couple-photos)과 정책이 만들어졌는지 확인해 주세요.';
        throw err;
      }
    }

    const row = {
      id: photo.id,
      caption: photo.caption || '',
      taken_date: photo.date || null,
      tag: photo.tag || '',
      source: photo.source === 'log' ? 'log' : 'gallery',
      log_id: photo.logId || null,
      width: photo.width || null,
      height: photo.height || null,
      storage_path: storagePath,
      created_at: photo.createdAt || new Date().toISOString(),
    };
    await this.upsert('photos', row);

    const saved = { ...photo, storagePath };
    this.photoMap.set(photo.id, saved);
    return saved;
  }

  async deletePhoto(id) {
    const photo = this.photoMap.get(id);
    if (photo && photo.storagePath) {
      try {
        await fetch(`${this.url}/storage/v1/object/${encodeURIComponent(this.bucket)}/${this.encodedPath(photo.storagePath)}`, {
          method: 'DELETE',
          headers: this.authHeaders(),
        });
      } catch (err) {
        /* 사진 파일이 이미 없어도 아래 DB 정리는 계속합니다. */
      }
    }
    await this.rest(`/rest/v1/photos?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Prefer: 'return=minimal' },
    });
    this.photoMap.delete(id);
  }

  async getPhotoURL(photoId) {
    const photo = this.photoMap.get(photoId);
    if (!photo || !photo.storagePath) return '';
    return `${this.url}/storage/v1/object/public/${encodeURIComponent(this.bucket)}/${this.encodedPath(photo.storagePath)}`;
  }

  async refresh() {
    return this.loadAll();
  }
}

/* ============================================================
 * 3) 팩토리
 * ============================================================ */

export function createStorage() {
  const cfg = getEffectiveConfig();
  if (isCloudConfig(cfg)) {
    return new SupabaseStorageAdapter(cfg);
  }
  return new LocalStorageAdapter();
}
