import { createClient } from '@vercel/kv';

export default async function handler(req, res) {
  const kv = createClient({
    url: process.env.STORAGE_REST_API_URL,
    token: process.env.STORAGE_REST_API_TOKEN,
  });

  if (req.method === 'POST') {
    const { label, content } = req.body;
    await kv.set(label, content);
    return res.status(200).json({ success: true });
  }

  if (req.method === 'GET') {
    const keys = await kv.keys('*');
    const data = await Promise.all(keys.map(async (k) => ({ label: k, content: await kv.get(k) })));
    return res.status(200).json(data);
  }
}