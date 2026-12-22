import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from './route';

const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const EMAILJS = 'https://api.emailjs.com/api/v1.0/email/send';

const valid = {
  name: 'Ada',
  email: 'ada@example.com',
  message: 'Hello there',
  token: 'tok-123',
  website: '',
};

let ipCounter = 0;
function req(body: unknown, ip = `10.0.0.${++ipCounter}`) {
  return new Request('http://localhost/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  vi.stubEnv('TURNSTILE_SECRET_KEY', 'secret');
  vi.stubEnv('EMAILJS_SERVICE_ID', 'svc');
  vi.stubEnv('EMAILJS_TEMPLATE_ID', 'tpl');
  vi.stubEnv('EMAILJS_PUBLIC_KEY', 'pub');
  vi.stubEnv('EMAILJS_PRIVATE_KEY', 'priv');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const ok = (body: unknown = {}) => new Response(JSON.stringify(body), { status: 200 });

describe('POST /api/contact', () => {
  it('400 on malformed JSON', async () => {
    expect((await POST(req('{nope'))).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('400 on invalid body', async () => {
    const res = await POST(req({ ...valid, email: 'not-an-email' }));
    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('400 when the turnstile token is missing', async () => {
    const { token: _t, ...rest } = valid;
    const res = await POST(req(rest));
    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('200 without sending when the honeypot is filled', async () => {
    const res = await POST(req({ ...valid, website: 'http://spam.example' }));
    expect(res.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('403 when siteverify rejects the token', async () => {
    fetchMock.mockResolvedValueOnce(ok({ success: false, 'error-codes': ['invalid-input-response'] }));
    const res = await POST(req(valid));
    expect(res.status).toBe(403);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe(SITEVERIFY);
  });

  it('verifies the token then sends through EmailJS and returns 200', async () => {
    fetchMock.mockResolvedValueOnce(ok({ success: true })).mockResolvedValueOnce(new Response('OK', { status: 200 }));
    const res = await POST(req(valid, '203.0.113.9'));
    expect(res.status).toBe(200);

    const [verifyUrl, verifyInit] = fetchMock.mock.calls[0];
    expect(verifyUrl).toBe(SITEVERIFY);
    const verifyBody = new URLSearchParams(String(verifyInit.body));
    expect(verifyBody.get('secret')).toBe('secret');
    expect(verifyBody.get('response')).toBe('tok-123');
    expect(verifyBody.get('remoteip')).toBe('203.0.113.9');

    const [mailUrl, mailInit] = fetchMock.mock.calls[1];
    expect(mailUrl).toBe(EMAILJS);
    expect(mailInit.method).toBe('POST');
    expect(JSON.parse(mailInit.body)).toEqual({
      service_id: 'svc',
      template_id: 'tpl',
      user_id: 'pub',
      accessToken: 'priv',
      template_params: { name: 'Ada', email: 'ada@example.com', message: 'Hello there' },
    });
  });

  it('502 when EmailJS fails', async () => {
    fetchMock
      .mockResolvedValueOnce(ok({ success: true }))
      .mockResolvedValueOnce(new Response('boom', { status: 400 }));
    expect((await POST(req(valid))).status).toBe(502);
  });

  it('429 after too many requests from the same IP', async () => {
    fetchMock.mockImplementation(async () => ok({ success: false }));
    const ip = '198.51.100.7';
    const statuses: number[] = [];
    for (let i = 0; i < 7; i++) statuses.push((await POST(req(valid, ip))).status);
    expect(statuses.slice(0, 5)).toEqual([403, 403, 403, 403, 403]);
    expect(statuses[5]).toBe(429);
    expect(statuses[6]).toBe(429);
  });
});
