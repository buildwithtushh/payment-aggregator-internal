import { lazy } from 'react';
import { getSecureItem, setSecureItem, flushSecureStorage } from '&src/utils/secureStorage';

/**
 * Enhanced lazy import with automatic retry on dynamic module fetch failures.
 * Prevents "Failed to fetch dynamically imported module" when Vite/Webpack reloads or rebuilds chunks.
 */
export const lazyWithRetry = (componentImport, pageName = 'Component') => {
  return lazy(async () => {
    const pageAlreadyRefreshed = Boolean(getSecureItem(`page_refreshed_${pageName}`, { session: true, persist: false }));

    try {
      const component = await componentImport();
      setSecureItem(`page_refreshed_${pageName}`, false, { session: true, persist: false });
      return component;
    } catch (error) {
      console.warn(`Dynamic import failed for ${pageName}. Attempting recovery...`, error);

      if (!pageAlreadyRefreshed) {
        setSecureItem(`page_refreshed_${pageName}`, true, { session: true, persist: false });
        await flushSecureStorage();
        window.location.reload();
        return new Promise(() => {}); // Halt execution while page reloads
      }

      // If already refreshed once and still failing, throw to Error Boundary
      throw error;
    }
  });
};

export default lazyWithRetry;
