import Redis from 'ioredis';

// Khởi tạo kết nối bằng biến REDIS_URL trong ảnh của bạn
const redis = new Redis(process.env.REDIS_URL);

export default async function handler(req, res) {
  try {
    if (req.method === 'POST') {
      const { label, content } = req.body;
      if (!label || !content) return res.status(400).json({ error: "Thiếu dữ liệu" });

      // Lưu vào Redis
      await redis.set(label, content);
      return res.status(200).json({ success: true });
    }

    if (req.method === 'GET') {
      // Lấy tất cả các keys (label)
      const keys = await redis.keys('*');
      if (keys.length === 0) return res.status(200).json([]);

      // Lấy nội dung tương ứng cho từng key
      const data = await Promise.all(
        keys.map(async (k) => ({ label: k, content: await redis.get(k) }))
      );
      return res.status(200).json(data);
    }
  } catch (err) {
    return res.status(500).json({ error: "Lỗi kết nối Redis: " + err.message });
  }
}