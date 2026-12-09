import { authenticated, validOrigin } from '../../lib/auth.js';

export async function onRequest({ request, env }) {
  const reply = (data, status = 200) => Response.json(data, {
    status, headers: { 'Cache-Control': 'private, no-store' }
  });
  if (!await authenticated(request, env)) return reply({ error: 'Sign in first.' }, 401);
  if (request.method === 'GET') {
    return reply({ email: await env.SITE_CONTENT.get('contact-recipient') || '' });
  }
  if (request.method !== 'POST') return reply({ error: 'Unsupported method.' }, 405);
  if (!validOrigin(request)) return reply({ error: 'Invalid origin.' }, 403);
  const data = await request.json().catch(() => null);
  const email = data?.email;
  if (typeof email !== 'string' || email.length > 254 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) {
    return reply({ error: 'Enter one email address.' }, 400);
  }
  await env.SITE_CONTENT.put('contact-recipient', email);
  return reply({ ok: true });
}
