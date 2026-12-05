import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { getFirebaseConfig, verifyFirebaseIdToken } from './lib/firebaseAuth.js';

const ADMIN_BOOTSTRAP_EMAIL = 'banheruka@gmail.com';
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

const ALLOWED_EXTENSIONS = new Map([
  ['image/png', 'png'],
  ['image/jpeg', 'jpg'],
  ['image/jpg', 'jpg'],
  ['image/webp', 'webp'],
  ['image/gif', 'gif'],
]);

async function verifyAdminFirebaseToken(authHeader) {
  const verified = await verifyFirebaseIdToken(authHeader);
  if (!verified) return null;

  const { token, payload } = verified;
  if (payload.email === ADMIN_BOOTSTRAP_EMAIL) {
    return payload;
  }

  // Fallback check against /admins/{uid} document using the caller's verified ID token
  const { projectId, firestoreDatabaseId } = getFirebaseConfig();
  const dbId = firestoreDatabaseId || '(default)';
  const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(dbId)}/documents/admins/${encodeURIComponent(payload.sub)}`;
  const adminRes = await fetch(docUrl, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (adminRes.ok) {
    return payload;
  }
  return null;
}

function detectImageExtension(buffer, declaredContentType) {
  if (buffer.length < 12) return null;
  // PNG
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'png';
  }
  // JPEG
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }
  // GIF87a / GIF89a
  const header6 = buffer.subarray(0, 6).toString('ascii');
  if (header6 === 'GIF87a' || header6 === 'GIF89a') {
    return 'gif';
  }
  // WEBP (RIFF....WEBP)
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  const normalizedType = typeof declaredContentType === 'string' ? declaredContentType.toLowerCase() : '';
  if (!ALLOWED_EXTENSIONS.has(normalizedType)) {
    return null;
  }
  return null;
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const verifiedAdmin = await verifyAdminFirebaseToken(req.headers?.authorization);
    if (!verifiedAdmin) {
      return res.status(401).json({ error: 'Admin authentication required for image uploads' });
    }

    const { fileName, fileBase64, contentType } = req.body || {};
    if (typeof fileName !== 'string' || typeof fileBase64 !== 'string' || !fileName.trim() || !fileBase64.trim()) {
      return res.status(400).json({ error: 'Missing file payload' });
    }

    const cleanBase64 = fileBase64.replace(/^data:[^;]+;base64,/, '').trim();
    const buffer = Buffer.from(cleanBase64, 'base64');
    if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
      return res.status(400).json({ error: 'Image must be non-empty and under 5 MB' });
    }

    const ext = detectImageExtension(buffer, contentType);
    if (!ext) {
      return res.status(400).json({ error: 'Only PNG, JPEG, WEBP, or GIF images are supported' });
    }

    const baseName = path
      .basename(fileName, path.extname(fileName))
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 48) || 'atelier_photo';
    const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${baseName}.${ext}`;

    const uploadsDir = path.resolve('uploads');
    await fs.promises.mkdir(uploadsDir, { recursive: true });
    const resolvedTarget = path.resolve(uploadsDir, safeName);
    if (!resolvedTarget.startsWith(uploadsDir + path.sep)) {
      return res.status(400).json({ error: 'Invalid upload path' });
    }

    await fs.promises.writeFile(resolvedTarget, buffer);
    return res.status(200).json({ url: `/uploads/${safeName}`, fileName: safeName });
  } catch (err) {
    console.error('Upload error:', err);
    return res.status(500).json({ error: 'Failed to process image upload' });
  }
}
