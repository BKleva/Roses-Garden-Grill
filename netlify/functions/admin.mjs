import { getStore } from '@netlify/blobs';

const USERNAME = process.env.ADMIN_USERNAME || '';
const PASSWORD = process.env.ADMIN_PASSWORD || ''; // fallback removed before committing

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export default async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
      status: 400, headers: { 'Content-Type': 'application/json', ...CORS },
    });
  }

  if (body.username !== USERNAME || body.password !== PASSWORD) {
    return new Response(JSON.stringify({ error: 'Wrong password' }), {
      status: 401, headers: { 'Content-Type': 'application/json', ...CORS },
    });
  }

  const store = getStore('roses-media');
  const json = (data, status = 200) =>
    new Response(JSON.stringify(data), {
      status, headers: { 'Content-Type': 'application/json', ...CORS },
    });

  if (body.action === 'upload') {
    const { key, image, mimeType } = body;
    const base64 = image.replace(/^data:[^;]+;base64,/, '');
    const buffer = Buffer.from(base64, 'base64');
    await store.set(key, buffer, { metadata: { mimeType: mimeType || 'image/jpeg' } });
    return json({ success: true, url: `/api/img?key=${encodeURIComponent(key)}` });
  }

  if (body.action === 'get-config') {
    const config = await store.get('site-config', { type: 'json' }).catch(() => null);
    return json(config || { gallery: {}, about: {} });
  }

  if (body.action === 'save-config') {
    await store.setJSON('site-config', body.config);
    return json({ success: true });
  }

  if (body.action === 'delete') {
    await store.delete(body.key).catch(() => {});
    return json({ success: true });
  }

  return json({ error: 'Unknown action' }, 400);
};

