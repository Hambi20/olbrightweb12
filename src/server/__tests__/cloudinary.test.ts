import '../envInit';
import assert from 'assert';
import {
  validateImageBuffer,
  base64ToBuffer,
  getCloudinaryConfig,
  isCloudinaryConfigured,
  getCloudinaryDiagnostic,
  uploadBufferToCloudinary
} from '../cloudinary';

export async function runCloudinaryTests() {
  console.log('Running Cloudinary Secure Upload Unit Tests...');

  // 1. Test base64ToBuffer
  const testBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const buffer = base64ToBuffer(testBase64);
  assert.ok(buffer instanceof Buffer, 'Base64 conversion should produce a Node Buffer');
  assert.strictEqual(buffer.length > 0, true, 'Converted buffer should not be empty');

  // 2. Test validateImageBuffer with correct PNG magic bytes
  const pngBuffer = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  const pngVal = validateImageBuffer(pngBuffer);
  assert.strictEqual(pngVal.valid, true, 'Should validate correct PNG magic bytes');
  assert.strictEqual(pngVal.mime, 'image/png', 'MIME type should be image/png');

  // 3. Test validateImageBuffer with correct JPEG magic bytes
  const jpegBuffer = Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46]);
  const jpegVal = validateImageBuffer(jpegBuffer);
  assert.strictEqual(jpegVal.valid, true, 'Should validate correct JPEG magic bytes');
  assert.strictEqual(jpegVal.mime, 'image/jpeg', 'MIME type should be image/jpeg');

  // 4. Test validateImageBuffer with correct WEBP magic bytes
  const webpBuffer = Buffer.alloc(16);
  webpBuffer.write('RIFF', 0, 4, 'ascii');
  webpBuffer.write('WEBP', 8, 4, 'ascii');
  const webpVal = validateImageBuffer(webpBuffer);
  assert.strictEqual(webpVal.valid, true, 'Should validate correct WEBP magic bytes');
  assert.strictEqual(webpVal.mime, 'image/webp', 'MIME type should be image/webp');

  // 5. Test validateImageBuffer with correct PDF magic bytes
  const pdfBuffer = Buffer.from([0x25, 0x50, 0x44, 0x46, 0x2D, 0x31, 0x2E, 0x35]);
  const pdfVal = validateImageBuffer(pdfBuffer);
  assert.strictEqual(pdfVal.valid, true, 'Should validate correct PDF magic bytes');
  assert.strictEqual(pdfVal.mime, 'application/pdf', 'MIME type should be application/pdf');

  // 6. Test validateImageBuffer size limit (5MB)
  const hugeBuffer = Buffer.alloc(5 * 1024 * 1024 + 10);
  const hugeVal = validateImageBuffer(hugeBuffer);
  assert.strictEqual(hugeVal.valid, false, 'Should reject files exceeding 5MB limit');
  assert.strictEqual(hugeVal.error, 'File size exceeds maximum 5 MB limit');

  // 7. Test validateImageBuffer with spoofed/invalid bytes
  const textBuffer = Buffer.from('GIF89a....This is some random spoofed text');
  const textVal = validateImageBuffer(textBuffer);
  assert.strictEqual(textVal.valid, false, 'Should reject unsupported, spoofed, or malformed magic bytes');
  assert.ok(textVal.error?.includes('Malformed, spoofed, or unsupported'), 'Should return a clear type error message');

  // 8. Test getCloudinaryDiagnostic security (No secret leakage)
  const diagnostic = getCloudinaryDiagnostic();
  assert.strictEqual(typeof diagnostic.configured, 'boolean', 'configured must be a boolean');
  assert.strictEqual(diagnostic.provider, 'Cloudinary', 'provider must be Cloudinary');
  assert.ok(['configured', 'not_configured'].includes(diagnostic.uploadCapability), 'uploadCapability must be valid enum');
  assert.strictEqual((diagnostic as any).apiKey, undefined, 'API key must NEVER be in diagnostic output');
  assert.strictEqual((diagnostic as any).apiSecret, undefined, 'API secret must NEVER be in diagnostic output');
  assert.strictEqual((diagnostic as any).cloudUrl, undefined, 'Cloud URL must NEVER be in diagnostic output');

  // 9. Test safe failure on unconfigured environment
  if (!isCloudinaryConfigured()) {
    try {
      await uploadBufferToCloudinary(pngBuffer, 'receipts');
      assert.fail('Should not succeed when Cloudinary is not configured');
    } catch (err: any) {
      assert.strictEqual(err.code, 'missing_credentials', 'Should throw missing_credentials code on unconfigured environment');
    }
  }

  console.log('✅ Cloudinary secure upload unit tests passed successfully!');
}

runCloudinaryTests();
