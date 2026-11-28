import { getStore } from '@netlify/blobs';

export default async (req) => {
  const url = new URL(req.url);
  const key = url.searchParams.get('key');
  if (!key) return new Response('Not found', { status: 404 });

  const store = getStore('roses-media');
  const result = await store.getWithMetadata(key, { type: 'arrayBuffer' }).catch(() => null);
  if (!result || !result.data) return new Response('Not found', { status: 404 });

  return new Response(result.data, {
    headers: {
      'Content-Type': result.metadata?.mimeType || 'image/jpeg',
      'Cache-Control': 'public, max-age=86400',
    },
  });
};

