/** Cloudflare's documented always-pass test keys (https://developers.cloudflare.com/turnstile/troubleshooting/testing/). */
export const TURNSTILE_TEST_SITE_KEY = '1x00000000000000000000AA';
export const TURNSTILE_TEST_SECRET_KEY = '1x0000000000000000000000000000000AA';

export const TURNSTILE_SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** Site key for the widget; in development falls back to the always-pass test key. */
export function getTurnstileSiteKey(): string {
  const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  if (key) return key;
  return process.env.NODE_ENV === 'production' ? '' : TURNSTILE_TEST_SITE_KEY;
}

/** Secret key for server verification; in development falls back to the always-pass test secret. */
export function getTurnstileSecretKey(): string {
  const key = process.env.TURNSTILE_SECRET_KEY;
  if (key) return key;
  return process.env.NODE_ENV === 'production' ? '' : TURNSTILE_TEST_SECRET_KEY;
}
