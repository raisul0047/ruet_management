import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream';

interface UploadResult {
  fileId: string;
  fileName: string;
  fileUrl: string;
  publicId: string;
}

class CloudinaryService {
  private isConfigured: boolean = false;

  constructor() {
    try {
      const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
      const apiKey = process.env.CLOUDINARY_API_KEY;
      const apiSecret = process.env.CLOUDINARY_API_SECRET;

      if (!cloudName || !apiKey || !apiSecret) {
        console.log('⚠️  Cloudinary: Not configured. Add credentials to .env file.');
        console.log('   Required: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET');
        this.isConfigured = false;
        return;
      }

      cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
        secure: true
      });

      this.isConfigured = true;
      console.log('✅ Cloudinary configured successfully');
      console.log(`   Cloud Name: ${cloudName}`);
    } catch (error) {
      console.error('❌ Failed to initialize Cloudinary:', error);
      this.isConfigured = false;
    }
  }

  /**
   * Check if Cloudinary is configured
   */
  isEnabled(): boolean {
    return this.isConfigured;
  }

  /**
   * Upload file to Cloudinary
   */
  async uploadFile(
    fileBuffer: Buffer,
    fileName: string,
    folder: string = 'materials'
  ): Promise<UploadResult> {
    if (!this.isConfigured) {
      throw new Error('Cloudinary is not configured');
    }

    try {
      console.log('📤 Uploading to Cloudinary:', fileName);

      // Create a readable stream from buffer
      const stream = Readable.from(fileBuffer);

      // Upload to Cloudinary
      const result = await new Promise<any>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: folder,
            resource_type: 'auto', // Automatically detect file type
            public_id: `${Date.now()}-${fileName.replace(/[^a-zA-Z0-9.-]/g, '_')}`,
            use_filename: true,
            unique_filename: false
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );

        stream.pipe(uploadStream);
      });

      console.log('✅ Uploaded to Cloudinary:', result.public_id);

      return {
        fileId: result.public_id,
        fileName: fileName,
        fileUrl: result.secure_url,
        publicId: result.public_id
      };
    } catch (error: any) {
      console.error('❌ Failed to upload to Cloudinary:', error);
      throw new Error(`Failed to upload file to Cloudinary: ${error.message}`);
    }
  }

  /**
   * Delete file from Cloudinary
   */
  async deleteFile(publicId: string): Promise<void> {
    if (!this.isConfigured) {
      throw new Error('Cloudinary is not configured');
    }

    try {
      const result = await cloudinary.uploader.destroy(publicId);
      console.log('✅ File deleted from Cloudinary:', publicId, result);
    } catch (error: any) {
      console.error('❌ Failed to delete from Cloudinary:', error);
      throw new Error(`Failed to delete file: ${error.message}`);
    }
  }

  /**
   * Get file URL
   */
  getFileUrl(publicId: string): string {
    if (!this.isConfigured) {
      throw new Error('Cloudinary is not configured');
    }

    return cloudinary.url(publicId, {
      secure: true,
      resource_type: 'auto'
    });
  }
}

// Export singleton instance
export const cloudinaryService = new CloudinaryService();
export default cloudinaryService;
