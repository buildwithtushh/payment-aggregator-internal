import { describe, it, expect, beforeEach } from 'vitest';
import {
  setSecureItem,
  getSecureItem,
  getSecureRawItem,
  removeSecureItem,
  flushSecureStorage,
  hydrateSecureStorage,
  isValueEncrypted,
  clearSecureStorage,
} from '&src/utils/secureStorage';

describe('secureStorage (AES-256-GCM encrypted localStorage & sessionStorage)', () => {
  beforeEach(() => {
    clearSecureStorage({ session: true, persist: true });
  });

  it('encrypts values in localStorage and sessionStorage with enc:aes256gcm prefix', async () => {
    const profile = { pfId: '145538', employeeName: 'Tarun Sharma', role: 'CO' };
    setSecureItem('userDetails', profile, { session: true, persist: true });
    await flushSecureStorage();

    // Reads synchronously from decrypted cache
    expect(getSecureItem('userDetails')).toEqual(profile);

    // Persisted raw values must be ciphertext, never plaintext
    const rawLocal = window.localStorage.getItem('userDetails');
    const rawSession = window.sessionStorage.getItem('userDetails');
    expect(isValueEncrypted(rawLocal)).toBe(true);
    expect(isValueEncrypted(rawSession)).toBe(true);
    expect(rawLocal).not.toContain('Tarun Pandey');
    expect(rawSession).not.toContain('145538');
  });

  it('removes keys from cache and both storage layers', async () => {
    setSecureItem('role', 'BO', { session: true, persist: true });
    await flushSecureStorage();
    expect(getSecureRawItem('role')).toBe('BO');

    removeSecureItem('role');
    expect(getSecureRawItem('role')).toBeNull();
    expect(window.localStorage.getItem('role')).toBeNull();
    expect(window.sessionStorage.getItem('role')).toBeNull();
  });

  it('migrates legacy plaintext entries to AES-256-GCM during hydrateSecureStorage', async () => {
    window.localStorage.setItem('legacyKey', 'plain-secret-value');
    await hydrateSecureStorage();

    const migrated = window.localStorage.getItem('legacyKey');
    expect(isValueEncrypted(migrated)).toBe(true);
    expect(migrated).not.toContain('plain-secret-value');
    expect(getSecureRawItem('legacyKey')).toBe('plain-secret-value');
  });
});
