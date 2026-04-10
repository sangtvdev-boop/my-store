import { createClient } from '@vercel/kv';

export default async function handler(req, res) {
  // Sử dụng trực tiếp biến REDIS_URL mà bạn thấy trong ảnh Settings
  // Vercel KV có thể tự suy luận Token từ URL Redis nếu cấu hình đúng
  const kv = createClient({
    url: process.env.REDIS_URL,
  });

  try {
    if (req.method === 'POST') {
      const { label, content } = req.body;
      if (!label || !content) {
        return res.status(400).json({ error: "Vui lòng nhập đủ label và nội dung" });
      }
      await kv.set(label, content);
      return res.status(200).json({ success: true });
    }

    if (req.method === 'GET') {
      const keys = await kv.keys('*');
      if (keys.length === 0) return res.status(200).json([]);

      const data = await Promise.all(
        keys.map(async (k) => ({ label: k, content: await kv.get(k) }))
      );
      return res.status(200).json(data);
    }
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}