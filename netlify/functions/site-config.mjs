import { getStore } from '@netlify/blobs';

export default async () => {
  const store = getStore('roses-media');
  const config = await store.get('site-config', { type: 'json' }).catch(() => null);
  return new Response(JSON.stringify(config || { gallery: {}, about: {} }), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=30',
    },
  });
};

