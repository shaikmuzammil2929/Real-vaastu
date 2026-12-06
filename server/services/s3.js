import crypto from 'node:crypto';
import path from 'node:path';
import { S3Client, PutObjectCommand, DeleteObjectCommand, HeadBucketCommand } from '@aws-sdk/client-s3';

function getBucket() {
  return process.env.AWS_S3_BUCKET || 'real-vasthuu';
}

function getRegion() {
  return process.env.AWS_REGION || 'ap-south-2';
}

function getS3Client() {
  return new S3Client({
    region: getRegion(),
    credentials:
      process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
        ? {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
          }
        : undefined,
  });
}

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const ALLOWED_PDF_TYPES = new Set(['application/pdf']);

export function getS3PublicUrl(key) {
  return `https://${getBucket()}.s3.${getRegion()}.amazonaws.com/${key}`;
}

export function extractS3KeyFromUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const bucket = getBucket();
  const region = getRegion();
  const prefix = `https://${bucket}.s3.${region}.amazonaws.com/`;
  if (url.startsWith(prefix)) {
    return url.slice(prefix.length);
  }
  const altPrefix = `https://${bucket}.s3.amazonaws.com/`;
  if (url.startsWith(altPrefix)) {
    return url.slice(altPrefix.length);
  }
  return null;
}

export function validateUploadFile(file, kind = 'image') {
  if (!file) {
    return 'No file provided.';
  }
  if (kind === 'pdf') {
    if (!ALLOWED_PDF_TYPES.has(file.mimetype)) {
      return 'Invalid file type. Only PDF files are allowed.';
    }
    if (file.size > 100 * 1024 * 1024) {
      return 'PDF file size exceeds the 100 MB limit.';
    }
    return null;
  }
  if (!ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
    return 'Invalid image format. Only JPG, PNG, WebP, or GIF are allowed.';
  }
  if (file.size > 5 * 1024 * 1024) {
    return 'Image size exceeds the 5 MB limit.';
  }
  return null;
}

export async function uploadBufferToS3(file, folder = 'media') {
  const ext = path.extname(file.originalname || '').toLowerCase() || (file.mimetype === 'application/pdf' ? '.pdf' : '.jpg');
  const safeFolder = folder.replace(/[^a-zA-Z0-9/_-]/g, '');
  const uniqueName = `${Date.now()}-${crypto.randomUUID()}${ext}`;
  const key = `${safeFolder}/${uniqueName}`;

  const bucket = getBucket();
  await getS3Client().send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
      CacheControl: 'public, max-age=31536000, immutable',
    })
  );

  return {
    key,
    url: getS3PublicUrl(key),
    bucket,
    size: file.size,
    mimetype: file.mimetype,
    originalName: file.originalname,
  };
}

export async function deleteObjectFromS3(key) {
  if (!key) return;
  await getS3Client().send(
    new DeleteObjectCommand({
      Bucket: getBucket(),
      Key: key,
    })
  );
}

export async function checkS3Health() {
  const bucket = getBucket();
  const region = getRegion();
  if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
    return { configured: false, reachable: false, bucket, region };
  }
  try {
    await getS3Client().send(new HeadBucketCommand({ Bucket: bucket }));
    return { configured: true, reachable: true, bucket, region };
  } catch (err) {
    return { configured: true, reachable: false, bucket, region, error: err.message };
  }
}
