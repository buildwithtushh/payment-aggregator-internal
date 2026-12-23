// ─────────────────────────────────────────────────────────────────────────────
// ENCRYPTED STORAGE UTILITIES (AES-256-GCM backed SessionStorage + LocalStorage)
// ─────────────────────────────────────────────────────────────────────────────

import {
  setSecureItem,
  getSecureItem,
  getSecureRawItem,
  removeSecureItem,
  clearSecureStorage,
  hydrateSecureStorage,
  flushSecureStorage,
  isValueEncrypted,
} from '&src/utils/secureStorage';

export {
  hydrateSecureStorage,
  flushSecureStorage,
  isValueEncrypted,
  getSecureRawItem,
  clearSecureStorage,
};

// Save encrypted data into sessionStorage + localStorage using AES-256-GCM
export const setEncryptedItem = (key, value) => {
  try {
    setSecureItem(key, value, { session: true, persist: true });
  } catch (error) {
    console.error("Encryption error:", error);
  }
};

// Read decrypted data from sessionStorage / localStorage
export const getDecryptedItem = (key) => {
  try {
    return getSecureItem(key, { session: true, persist: true });
  } catch (error) {
    console.error("Decryption error:", error);
    return null;
  }
};

// Set item in storage safely (AES-256-GCM encrypted in both sessionStorage and localStorage)
export const setStoredItem = (key, value, options = { session: true, persist: true }) => {
  try {
    setSecureItem(key, value, options);
  } catch (error) {
    console.error("Storage set error:", error);
  }
};

// Get decrypted item from storage safely (JSON-parsed if valid JSON)
export const getStoredItem = (key, options = { session: true, persist: true }) => {
  try {
    return getSecureItem(key, options);
  } catch (error) {
    console.error("Storage get error:", error);
    return null;
  }
};

// Remove data from cache and encrypted browser storage
export const removeItem = (key, options = { session: true, persist: true }) => {
  removeSecureItem(key, options);
};
