// ─────────────────────────────────────────────────────────────────────────────
// CENTRAL BANK OF INDIA — PAPG SESSION & COOKIE MANAGEMENT (ENCRYPTED STORAGE)
// ─────────────────────────────────────────────────────────────────────────────

import {
  setSecureItem,
  getSecureRawItem,
  removeSecureItem,
  clearSecureStorage,
} from '&src/utils/secureStorage';

const AUTH_KEYS = ['accessToken', 'role', 'userDetails', 'userId', 'username'];

/**
 * Stores one or more auth/session items encrypted in sessionStorage and localStorage,
 * and clears legacy plaintext cookies so sensitive data isn't exposed unencrypted.
 * @param {Object|Array} cookieData - { name: string, value: string } or array of such objects
 */
const setCookies = (cookieData) => {
  if (typeof window === 'undefined') return;
  const items = Array.isArray(cookieData) ? cookieData : [cookieData];
  items.forEach((item) => {
    if (!item || !item.name) return;
    const { name, value } = item;
    setSecureItem(name, value ?? '', { session: true, persist: true });

    // Remove any legacy plaintext cookie with the same key
    try {
      document.cookie = `${encodeURIComponent(name)}=; path=/; max-age=0; SameSite=Lax`;
    } catch {}
  });
};

const setCookie = setCookies;

/**
 * Gets a decrypted session value by name from encrypted sessionStorage / localStorage.
 * @param {string} name
 * @returns {string|null}
 */
const getCookie = (name) => {
  if (typeof window === 'undefined' || !name) return null;

  const val = getSecureRawItem(name, { session: true, persist: true });
  if (val !== null && val !== undefined) return val;

  try {
    const match = document.cookie.match(new RegExp('(^|;\\s*)' + encodeURIComponent(name) + '=([^;]*)'));
    if (match) return decodeURIComponent(match[2]);
  } catch {}

  return null;
};

/**
 * Removes a key across encrypted storage layers and cookies.
 * @param {string} name
 */
const removeCookie = (name) => {
  if (typeof window === 'undefined' || !name) return;

  removeSecureItem(name, { session: true, persist: true });

  try {
    document.cookie = `${encodeURIComponent(name)}=; path=/; max-age=0; SameSite=Lax`;
  } catch {}
};

/**
 * Clears all auth session data across encrypted sessionStorage, localStorage, and cookies.
 */
const clearAllCookie = () => {
  if (typeof window === 'undefined') return;

  clearSecureStorage({ session: true, persist: false });

  AUTH_KEYS.forEach((k) => {
    removeSecureItem(k, { session: false, persist: true });
    try {
      document.cookie = `${encodeURIComponent(k)}=; path=/; max-age=0; SameSite=Lax`;
    } catch {}
  });
};

export {
  setCookie,
  setCookies,
  getCookie,
  removeCookie,
  clearAllCookie,
};
