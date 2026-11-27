import fs from 'node:fs';
import path from 'node:path';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { fileName, fileBase64 } = req.body;
    if (!fileName || !fileBase64) return res.status(400).json({ error: 'Missing file' });
    const buffer = Buffer.from(fileBase64, 'base64');
    const safeName = `${Date.now()}-${fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const uploadsDir = path.resolve('uploads');
    await fs.promises.mkdir(uploadsDir, { recursive: true });
    await fs.promises.writeFile(path.join(uploadsDir, safeName), buffer);
    return res.status(200).json({ url: `/uploads/${safeName}`, fileName: safeName });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}
