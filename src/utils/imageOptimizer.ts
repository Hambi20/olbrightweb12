/**
 * Client-Side Image Minimizer & Standardizer
 * Automatically compresses high-resolution camera images/photos (e.g. 5-20 MB mobile photos)
 * into high-clarity, web-standard sizes (e.g. ~400 KB - 1.2 MB) while maintaining razor-sharp
 * readability of receipts and educational documents.
 */

export interface OptimizedImageResult {
  file: File;
  originalSize: number;
  optimizedSize: number;
  isOptimized: boolean;
  reductionPercentage: number;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function optimizeImageFile(
  file: File,
  options: {
    maxDimension?: number;
    quality?: number;
  } = {}
): Promise<OptimizedImageResult> {
  const { maxDimension = 1920, quality = 0.82 } = options;
  const originalSize = file.size;

  // Non-image files (like PDFs) or SVGs cannot/should not be compressed with canvas
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
    return {
      file,
      originalSize,
      optimizedSize: originalSize,
      isOptimized: false,
      reductionPercentage: 0
    };
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      try {
        let { width, height } = img;

        // Calculate aspect ratio scaled to maxDimension
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return resolve({
            file,
            originalSize,
            optimizedSize: originalSize,
            isOptimized: false,
            reductionPercentage: 0
          });
        }

        // Fill background with white for documents in case of transparent source
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);

        // Enable high quality bicubic interpolation
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to JPEG format with chosen compression quality
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              return resolve({
                file,
                originalSize,
                optimizedSize: originalSize,
                isOptimized: false,
                reductionPercentage: 0
              });
            }

            // Only use optimized version if it genuinely saves space or if size was large
            if (blob.size < originalSize || originalSize > 1.5 * 1024 * 1024) {
              const baseName = file.name.replace(/\.[^/.]+$/, '');
              const newFileName = `${baseName}.jpg`;
              const optimizedFile = new File([blob], newFileName, {
                type: 'image/jpeg',
                lastModified: Date.now()
              });

              const reduction = Math.max(0, Math.round(((originalSize - blob.size) / originalSize) * 100));

              return resolve({
                file: optimizedFile,
                originalSize,
                optimizedSize: blob.size,
                isOptimized: true,
                reductionPercentage: reduction
              });
            }

            // Keep original if it was already smaller
            return resolve({
              file,
              originalSize,
              optimizedSize: originalSize,
              isOptimized: false,
              reductionPercentage: 0
            });
          },
          'image/jpeg',
          quality
        );
      } catch (err) {
        console.warn('Image optimization canvas error:', err);
        return resolve({
          file,
          originalSize,
          optimizedSize: originalSize,
          isOptimized: false,
          reductionPercentage: 0
        });
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({
        file,
        originalSize,
        optimizedSize: originalSize,
        isOptimized: false,
        reductionPercentage: 0
      });
    };

    img.src = objectUrl;
  });
}
