import 'dotenv/config';

// Ensure environment variables are clean and safe before any other modules load.
// If an empty or invalid CLOUDINARY_URL is present, the Cloudinary SDK will crash on load.
if (process.env.CLOUDINARY_URL !== undefined && !process.env.CLOUDINARY_URL.startsWith('cloudinary://')) {
  console.warn('Removing invalid or empty CLOUDINARY_URL from environment to prevent Cloudinary SDK crash.');
  delete process.env.CLOUDINARY_URL;
}
