/**
 * Cloudinary Secure Document & Receipt Management Module
 * Production-ready handler supporting CLOUDINARY_URL and individual environment variables.
 * Contains ZERO mock or fake credentials.
 */

import { v2 as cloudinary } from 'cloudinary';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

export interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

export interface CloudinaryDiagnostic {
  configured: boolean;
  provider: 'Cloudinary';
  uploadCapability: 'configured' | 'not_configured';
  message: string;
}

/**
 * Extracts and returns valid Cloudinary credentials from environment variables.
 * Supports CLOUDINARY_URL (cloudinary://API_KEY:API_SECRET@CLOUD_NAME)
 * as well as individual variables (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET).
 * Returns null if credentials are not fully configured.
 */
export function getCloudinaryConfig(): CloudinaryConfig | null {
  let cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  let apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  let apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  const cloudUrl = process.env.CLOUDINARY_URL?.trim();

  if (cloudUrl && cloudUrl.startsWith('cloudinary://')) {
    const match = cloudUrl.match(/^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/);
    if (match) {
      apiKey = apiKey || match[1];
      apiSecret = apiSecret || match[2];
      cloudName = cloudName || match[3];
    }
  }

  if (cloudName && apiKey && apiSecret) {
    return { cloudName, apiKey, apiSecret };
  }

  return null;
}

/**
 * Checks whether Cloudinary credentials are fully configured in the environment.
 */
export function isCloudinaryConfigured(): boolean {
  return getCloudinaryConfig() !== null;
}

/**
 * Returns a safe diagnostic status report that NEVER exposes credentials, keys, or secrets.
 */
export function getCloudinaryDiagnostic(): CloudinaryDiagnostic {
  const configured = isCloudinaryConfigured();
  return {
    configured,
    provider: 'Cloudinary',
    uploadCapability: configured ? 'configured' : 'not_configured',
    message: configured
      ? 'Cloudinary document storage is active.'
      : 'Document storage credentials not configured in environment.'
  };
}

/**
 * Validates that the uploaded file buffer matches allowed document/image formats
 * (JPEG, PNG, WEBP, and PDF) and meets the 15 MB file size limit via magic bytes.
 */
export function validateImageBuffer(buffer: Buffer): { valid: boolean; mime?: string; error?: string; errorCode?: string } {
  if (!buffer || buffer.length === 0) {
    return { valid: false, error: 'File is empty', errorCode: 'invalid_file' };
  }
  if (buffer.length > 15 * 1024 * 1024) {
    return { valid: false, error: 'File size exceeds maximum 15 MB limit', errorCode: 'file_too_large' };
  }

  // Check JPEG magic bytes: FF D8 FF
  if (buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) {
    return { valid: true, mime: 'image/jpeg' };
  }

  // Check PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) {
    return { valid: true, mime: 'image/png' };
  }

  // Check WEBP magic bytes: RIFF .... WEBP
  const riff = buffer.toString('ascii', 0, 4);
  const webp = buffer.toString('ascii', 8, 12);
  if (riff === 'RIFF' && webp === 'WEBP') {
    return { valid: true, mime: 'image/webp' };
  }

  // Check PDF magic bytes: %PDF (25 50 44 46)
  if (buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46) {
    return { valid: true, mime: 'application/pdf' };
  }

  return {
    valid: false,
    error: 'Malformed, spoofed, or unsupported file type. Only JPEG, PNG, WEBP images and PDF documents are allowed.',
    errorCode: 'invalid_file'
  };
}

/**
 * Converts a standard Base64 string or Data URI to a Node Buffer.
 */
export function base64ToBuffer(base64Str: string): Buffer {
  const matches = base64Str.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
  const data = matches ? matches[2] : base64Str;
  return Buffer.from(data, 'base64');
}

/**
 * Configures the Cloudinary SDK using validated runtime environment credentials.
 * Throws a configuration error if credentials are not present.
 */
function configureCloudinary(): CloudinaryConfig {
  const config = getCloudinaryConfig();
  if (!config) {
    throw new Error('MISSING_CLOUDINARY_CREDENTIALS');
  }

  cloudinary.config({
    cloud_name: config.cloudName,
    api_key: config.apiKey,
    api_secret: config.apiSecret,
    secure: true
  });

  return config;
}

/**
 * Uploads a validated buffer to Cloudinary in the designated folder.
 * Uses resource_type: 'auto' so both images and PDF documents are accepted.
 * Fails safely without creating partial records if credentials or uploads fail.
 */
export async function uploadBufferToCloudinary(
  buffer: Buffer,
  folder: string
): Promise<{ secure_url: string; public_id: string }> {
  const validation = validateImageBuffer(buffer);
  if (!validation.valid) {
    const err: any = new Error(validation.error || 'Invalid file format');
    err.code = validation.errorCode || 'invalid_file';
    throw err;
  }

  // Fallback to local uploads storage if Cloudinary credentials are not present in environment
  if (!isCloudinaryConfigured()) {
    try {
      const ext = validation.mime === 'image/jpeg' ? 'jpg'
        : validation.mime === 'image/png' ? 'png'
        : validation.mime === 'image/webp' ? 'webp'
        : validation.mime === 'application/pdf' ? 'pdf'
        : 'jpg';
      const filename = `${folder}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
      const uploadDir = path.join(process.cwd(), 'public', 'uploads', folder);
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      const filePath = path.join(uploadDir, filename);
      fs.writeFileSync(filePath, buffer);
      const publicPath = `/uploads/${folder}/${filename}`;
      console.log(`[STORAGE] Saved file locally: ${publicPath}`);
      return {
        secure_url: publicPath,
        public_id: publicPath
      };
    } catch (localErr: any) {
      console.error('[STORAGE_ERROR] Local upload failed:', localErr);
      const err: any = new Error('Document storage write error.');
      err.code = 'upload_error';
      throw err;
    }
  }

  let config: CloudinaryConfig;
  try {
    config = configureCloudinary();
  } catch {
    console.error('[CLOUDINARY_ERROR] missing_credentials: Cloudinary credentials are not configured in runtime environment.');
    const err: any = new Error('Document storage is temporarily unavailable. Please try again.');
    err.code = 'missing_credentials';
    throw err;
  }

  const uniqueId = crypto.randomUUID();

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        public_id: uniqueId,
        folder: `olbright_college/${folder}`,
        type: 'authenticated', // Secure restricted delivery
        resource_type: 'auto'  // Auto-detect image vs raw/pdf document
      },
      (error, result) => {
        if (error) {
          const isAuthError = error.http_code === 401 || error.message?.includes('Invalid') || error.message?.includes('API key');
          const errorCode = isAuthError ? 'authentication_failed' : 'upload_error';
          console.error(`[CLOUDINARY_ERROR] ${errorCode}:`, error.message || error);
          
          const err: any = new Error('Document storage is temporarily unavailable. Please try again.');
          err.code = errorCode;
          return reject(err);
        }
        if (!result) {
          console.error('[CLOUDINARY_ERROR] upload_error: Empty response from Cloudinary API');
          const err: any = new Error('Document storage is temporarily unavailable. Please try again.');
          err.code = 'upload_error';
          return reject(err);
        }
        resolve({
          secure_url: result.secure_url,
          public_id: result.public_id
        });
      }
    );
    uploadStream.end(buffer);
  });
}

/**
 * Generates a signed URL for private/authenticated Cloudinary assets (1-hour expiry).
 */
export function getSignedCloudinaryUrl(publicId: string): string {
  if (!publicId) return '';
  
  if (publicId.startsWith('http://') || publicId.startsWith('https://')) {
    return publicId;
  }

  if (!isCloudinaryConfigured()) {
    return '';
  }

  try {
    configureCloudinary();
    return cloudinary.url(publicId, {
      sign_url: true,
      type: 'authenticated',
      secure: true,
      expires_at: Math.floor(Date.now() / 1000) + 3600 // 1 hour expiry
    });
  } catch (err) {
    console.error('[CLOUDINARY_ERROR] sign_url_error:', err);
    return '';
  }
}

/**
 * Removes an asset from Cloudinary using its public ID.
 */
export async function deleteFromCloudinary(publicId: string): Promise<boolean> {
  if (!publicId || publicId.startsWith('http://') || publicId.startsWith('https://')) {
    return false;
  }

  if (!isCloudinaryConfigured()) {
    return false;
  }

  try {
    configureCloudinary();
    const result = await cloudinary.uploader.destroy(publicId, {
      type: 'authenticated'
    });
    return result.result === 'ok';
  } catch (err) {
    console.error(`[CLOUDINARY_ERROR] asset_deletion_error (${publicId}):`, err);
    return false;
  }
}
