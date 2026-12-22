import { z } from 'zod';
import { createRateLimiter } from '@/lib/contact/rate-limit';
import { TURNSTILE_SITEVERIFY_URL, getTurnstileSecretKey } from '@/lib/contact/turnstile';

export const runtime = 'nodejs';

const EMAILJS_URL = 'https://api.emailjs.com/api/v1.0/email/send';

const bodySchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().min(1).max(320).pipe(z.email()),
  message: z.string().trim().min(1).max(5000),
  token: z.string().min(1).max(4096),
});

// 5 submissions per IP per 10 minutes.
const allow = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

function json(body: Record<string, unknown>, status: number) {
  return Response.json(body, { status });
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || request.headers.get('x-real-ip') || 'unknown';
}

async function verifyTurnstile(token: string, ip: string): Promise<boolean> {
  const params = new URLSearchParams({ secret: getTurnstileSecretKey(), response: token });
  if (ip !== 'unknown') params.set('remoteip', ip);
  const res = await fetch(TURNSTILE_SITEVERIFY_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: params,
  });
  if (!res.ok) throw new Error(`siteverify ${res.status}`);
  const data = (await res.json()) as { success?: boolean };
  return data.success === true;
}

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (!allow(ip)) return json({ ok: false, error: 'rate_limited' }, 429);

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ ok: false, error: 'invalid_json' }, 400);
  }

  // Honeypot: bots fill the hidden `website` field. Pretend success, send nothing.
  const honeypot = (raw as { website?: unknown } | null)?.website;
  if (typeof honeypot === 'string' && honeypot.trim() !== '') return json({ ok: true }, 200);

  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) return json({ ok: false, error: 'invalid_body' }, 400);
  const { name, email, message, token } = parsed.data;

  const { EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY, EMAILJS_PRIVATE_KEY } = process.env;
  if (
    !getTurnstileSecretKey() ||
    !EMAILJS_SERVICE_ID ||
    !EMAILJS_TEMPLATE_ID ||
    !EMAILJS_PUBLIC_KEY ||
    !EMAILJS_PRIVATE_KEY
  ) {
    return json({ ok: false, error: 'server_misconfigured' }, 500);
  }

  try {
    if (!(await verifyTurnstile(token, ip))) return json({ ok: false, error: 'captcha_failed' }, 403);
  } catch {
    return json({ ok: false, error: 'captcha_unavailable' }, 502);
  }

  try {
    const res = await fetch(EMAILJS_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        service_id: EMAILJS_SERVICE_ID,
        template_id: EMAILJS_TEMPLATE_ID,
        user_id: EMAILJS_PUBLIC_KEY,
        accessToken: EMAILJS_PRIVATE_KEY,
        template_params: { name, email, message },
      }),
    });
    if (!res.ok) return json({ ok: false, error: 'email_failed' }, 502);
  } catch {
    return json({ ok: false, error: 'email_failed' }, 502);
  }

  return json({ ok: true }, 200);
}
