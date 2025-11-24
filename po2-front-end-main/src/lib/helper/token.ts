/**
 * Legacy localStorage-based JWT helpers have been removed.
 *
 * Clerk now manages authentication tokens, which are retrieved on demand
 * via its SDK (e.g., `getToken()` on the frontend) instead of being
 * stored manually in localStorage.
 *
 * The `clearTokens` helper previously removed JWTs from `localStorage`.
 * It is kept here as a **no-op** to avoid runtime import errors while the
 * app is migrated to Clerk-based sign-out flows.
 *
 * If you need to perform additional client-side cleanup on logout
 * (e.g. clearing app-specific localStorage keys), you can safely add that
 * logic inside this function. Do **not** try to manually clear Clerk
 * session tokens here.
 */

export function clearTokens(): void {
  // Intentionally left blank.
  // Add app-specific (non-Clerk) localStorage/sessionStorage cleanup here
  // if needed in the future.
}
