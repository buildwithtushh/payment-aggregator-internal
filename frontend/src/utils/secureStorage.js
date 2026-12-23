/**
 * Encrypted browser storage layer (localStorage + sessionStorage) using AES-256-GCM.
 *
 * All persisted values are stored as `enc:aes256gcm:<base64>` ciphertexts via the
 * Web Crypto API (`crypto.js`). An in-memory decrypted cache provides synchronous
 * reads for React renders, Redux initialization, and Axios interceptors after
 * `hydrateSecureStorage()` completes at application startup.
 */

import { CIPHER_PREFIX, decryptPayload, encryptPayload } from '&src/utils/crypto';

const DEFAULT_FALLBACK_KEY = 'papg-encrypted-browser-storage-key';

const sessionCache = new Map();
const localCache = new Map();
const sessionVersions = new Map();
const localVersions = new Map();
const pendingWrites = new Set();

const getStorageKeySecret = () => {
  const envKey =
    typeof import.meta !== 'undefined' && import.meta.env
      ? String(import.meta.env.VITE_ENCRYPTION_KEY || '').trim()
      : '';
  return envKey || DEFAULT_FALLBACK_KEY;
};

const getSessionStore = () =>
  typeof window !== 'undefined' && window.sessionStorage ? window.sessionStorage : null;

const getLocalStore = () =>
  typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;

const hasWebCrypto = () =>
  typeof globalThis !== 'undefined' && Boolean(globalThis.crypto?.subtle);

const serializeValue = (value) => {
  if (value === undefined || value === null) return '';
  return typeof value === 'string' ? value : JSON.stringify(value);
};

const parseMaybeJson = (raw) => {
  if (raw === null || raw === undefined) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
};

const persistEncrypted = (store, versions, key, plaintext, version) => {
  if (!store) return Promise.resolve();
  if (!hasWebCrypto()) {
    try {
      store.setItem(key, plaintext);
    } catch {}
    return Promise.resolve();
  }

  const job = encryptPayload(plaintext, getStorageKeySecret(), true)
    .then((cipher) => {
      if (versions.get(key) === version) {
        try {
          store.setItem(key, cipher);
        } catch (err) {
          console.warn(`[SECURE STORAGE] Failed to persist "${key}":`, err);
        }
      }
    })
    .catch((err) => {
      console.warn(`[SECURE STORAGE] Failed to encrypt "${key}":`, err);
    })
    .finally(() => {
      pendingWrites.delete(job);
    });

  pendingWrites.add(job);
  return job;
};

const hydrateSingleStore = async (store, cache, versions) => {
  if (!store) return;
  const keys = [];
  for (let i = 0; i < store.length; i += 1) {
    const k = store.key(i);
    if (k !== null) keys.push(k);
  }

  await Promise.all(
    keys.map(async (key) => {
      let raw = null;
      try {
        raw = store.getItem(key);
      } catch {
        return;
      }
      if (raw === null || raw === undefined) return;

      if (raw.startsWith(CIPHER_PREFIX)) {
        if (!hasWebCrypto()) return;
        try {
          const decrypted = await decryptPayload(raw, getStorageKeySecret());
          cache.set(key, serializeValue(decrypted));
        } catch {
          // Key changed or corrupted ciphertext — remove invalid entry cleanly
          try {
            store.removeItem(key);
          } catch {}
          cache.delete(key);
        }
      } else {
        // Legacy plaintext entry — load into cache and re-encrypt in place immediately
        cache.set(key, raw);
        const nextVersion = (versions.get(key) || 0) + 1;
        versions.set(key, nextVersion);
        await persistEncrypted(store, versions, key, raw, nextVersion);
      }
    })
  );
};

let hydrationPromise = null;

/**
 * Hydrates in-memory caches from encrypted localStorage/sessionStorage entries and
 * migrates any legacy plaintext entries to AES-256-GCM ciphertext in place.
 */
export const hydrateSecureStorage = () => {
  if (hydrationPromise) return hydrationPromise;
  hydrationPromise = Promise.all([
    hydrateSingleStore(getSessionStore(), sessionCache, sessionVersions),
    hydrateSingleStore(getLocalStore(), localCache, localVersions),
  ]);
  return hydrationPromise;
};

/**
 * Awaits all in-flight encryption writes to localStorage/sessionStorage.
 */
export const flushSecureStorage = async () => {
  if (pendingWrites.size === 0) return;
  await Promise.allSettled(Array.from(pendingWrites));
};

/**
 * Stores a value encrypted in sessionStorage and/or localStorage and updates cache synchronously.
 */
export const setSecureItem = (key, value, { session = true, persist = true } = {}) => {
  if (!key) return;
  const serialized = serializeValue(value);

  if (session) {
    const v = (sessionVersions.get(key) || 0) + 1;
    sessionVersions.set(key, v);
    sessionCache.set(key, serialized);
    persistEncrypted(getSessionStore(), sessionVersions, key, serialized, v);
  }

  if (persist) {
    const v = (localVersions.get(key) || 0) + 1;
    localVersions.set(key, v);
    localCache.set(key, serialized);
    persistEncrypted(getLocalStore(), localVersions, key, serialized, v);
  }
};

/**
 * Reads a decrypted raw string synchronously from cache (falls back to non-encrypted raw entry if unhydrated).
 */
export const getSecureRawItem = (key, { session = true, persist = true } = {}) => {
  if (!key) return null;

  if (session && sessionCache.has(key)) {
    return sessionCache.get(key);
  }
  if (persist && localCache.has(key)) {
    return localCache.get(key);
  }

  if (session) {
    const sStore = getSessionStore();
    const raw = sStore ? sStore.getItem(key) : null;
    if (raw !== null && !raw.startsWith(CIPHER_PREFIX)) {
      sessionCache.set(key, raw);
      return raw;
    }
  }
  if (persist) {
    const lStore = getLocalStore();
    const raw = lStore ? lStore.getItem(key) : null;
    if (raw !== null && !raw.startsWith(CIPHER_PREFIX)) {
      localCache.set(key, raw);
      return raw;
    }
  }

  return null;
};

/**
 * Reads and JSON-parses (when applicable) a decrypted value synchronously.
 */
export const getSecureItem = (key, options) => {
  const raw = getSecureRawItem(key, options);
  if (raw === null || raw === undefined) return null;
  return parseMaybeJson(raw);
};

/**
 * Removes a key from cache and browser storage.
 */
export const removeSecureItem = (key, { session = true, persist = true } = {}) => {
  if (!key) return;

  if (session) {
    sessionVersions.set(key, (sessionVersions.get(key) || 0) + 1);
    sessionCache.delete(key);
    try {
      getSessionStore()?.removeItem(key);
    } catch {}
  }

  if (persist) {
    localVersions.set(key, (localVersions.get(key) || 0) + 1);
    localCache.delete(key);
    try {
      getLocalStore()?.removeItem(key);
    } catch {}
  }
};

/**
 * Clears sessionStorage cache + backing store (and optionally localStorage).
 */
export const clearSecureStorage = ({ session = true, persist = false } = {}) => {
  if (session) {
    sessionCache.clear();
    sessionVersions.clear();
    try {
      getSessionStore()?.clear();
    } catch {}
  }

  if (persist) {
    localCache.clear();
    localVersions.clear();
    try {
      getLocalStore()?.clear();
    } catch {}
  }
};

/**
 * Checks whether a value in raw browser storage is stored in encrypted format.
 */
export const isValueEncrypted = (raw) =>
  typeof raw === 'string' && raw.startsWith(CIPHER_PREFIX);
