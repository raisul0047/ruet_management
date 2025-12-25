import { google } from 'googleapis';
import stream from 'stream';
import fs from 'fs';
import path from 'path';

// Types
interface UploadedFile {
  fileId: string;
  fileName: string;
  fileUrl: string;
  webViewLink: string;
  webContentLink: string;
}

class GoogleDriveService {
  private drive: any;
  private isConfigured: boolean = false;

  constructor() {
    try {
      // Check if credentials file exists
      const credentialsPath = path.join(process.cwd(), 'google-credentials.json');
      
      if (!fs.existsSync(credentialsPath)) {
        console.log('⚠️  Google Drive: No credentials file found. Using local storage.');
        console.log('   To enable Google Drive:');
        console.log('   1. Create a Google Cloud Project');
        console.log('   2. Enable Google Drive API');
        console.log('   3. Create Service Account and download credentials');
        console.log('   4. Save as google-credentials.json in backend folder');
        this.isConfigured = false;
        return;
      }

      const credentials = JSON.parse(fs.readFileSync(credentialsPath, 'utf8'));

      // Create auth client
      const auth = new google.auth.GoogleAuth({
        credentials,
        scopes: ['https://www.googleapis.com/auth/drive.file']
      });

      this.drive = google.drive({ version: 'v3', auth });
      this.isConfigured = true;
      console.log('✅ Google Drive API configured successfully');
    } catch (error) {
      console.error('❌ Failed to initialize Google Drive:', error);
      this.isConfigured = false;
    }
  }

  /**
   * Check if Google Drive is configured
   */
  isEnabled(): boolean {
    return this.isConfigured;
  }

  /**
   * Upload file to Google Drive
   */
  async uploadFile(
    fileBuffer: Buffer,
    fileName: string,
    mimeType: string,
    folderId?: string
  ): Promise<UploadedFile> {
    if (!this.isConfigured) {
      throw new Error('Google Drive is not configured');
    }

    try {
      // Create a readable stream from buffer
      const bufferStream = new stream.PassThrough();
      bufferStream.end(fileBuffer);

      const fileMetadata: any = {
        name: fileName,
        mimeType: mimeType
      };

      // Add to specific folder if provided
      if (folderId) {
        fileMetadata.parents = [folderId];
      }

      const media = {
        mimeType: mimeType,
        body: bufferStream
      };

      console.log('📤 Uploading to Google Drive:', fileName);

      const response = await this.drive.files.create({
        requestBody: fileMetadata,
        media: media,
        fields: 'id, name, webViewLink, webContentLink'
      });

      const fileId = response.data.id;

      // Make file publicly accessible (anyone with link can view)
      await this.drive.permissions.create({
        fileId: fileId,
        requestBody: {
          role: 'reader',
          type: 'anyone'
        }
      });

      console.log('✅ File uploaded successfully:', fileId);

      // Get the direct download link
      const file = await this.drive.files.get({
        fileId: fileId,
        fields: 'id, name, webViewLink, webContentLink'
      });

      return {
        fileId: file.data.id,
        fileName: file.data.name,
        fileUrl: `https://drive.google.com/uc?export=download&id=${file.data.id}`,
        webViewLink: file.data.webViewLink,
        webContentLink: file.data.webContentLink || `https://drive.google.com/uc?export=download&id=${file.data.id}`
      };
    } catch (error: any) {
      console.error('❌ Failed to upload to Google Drive:', error);
      throw new Error(`Failed to upload file to Google Drive: ${error.message}`);
    }
  }

  /**
   * Upload file from disk path
   */
  async uploadFileFromPath(
    filePath: string,
    fileName: string,
    mimeType: string,
    folderId?: string
  ): Promise<UploadedFile> {
    const fileBuffer = fs.readFileSync(filePath);
    return this.uploadFile(fileBuffer, fileName, mimeType, folderId);
  }

  /**
   * Delete file from Google Drive
   */
  async deleteFile(fileId: string): Promise<void> {
    if (!this.isConfigured) {
      throw new Error('Google Drive is not configured');
    }

    try {
      await this.drive.files.delete({
        fileId: fileId
      });
      console.log('✅ File deleted from Google Drive:', fileId);
    } catch (error: any) {
      console.error('❌ Failed to delete from Google Drive:', error);
      throw new Error(`Failed to delete file: ${error.message}`);
    }
  }

  /**
   * Get file metadata
   */
  async getFileMetadata(fileId: string): Promise<any> {
    if (!this.isConfigured) {
      throw new Error('Google Drive is not configured');
    }

    try {
      const response = await this.drive.files.get({
        fileId: fileId,
        fields: 'id, name, mimeType, size, createdTime, modifiedTime, webViewLink, webContentLink'
      });
      return response.data;
    } catch (error: any) {
      console.error('❌ Failed to get file metadata:', error);
      throw new Error(`Failed to get file metadata: ${error.message}`);
    }
  }

  /**
   * Create a folder in Google Drive
   */
  async createFolder(folderName: string, parentFolderId?: string): Promise<string> {
    if (!this.isConfigured) {
      throw new Error('Google Drive is not configured');
    }

    try {
      const fileMetadata: any = {
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder'
      };

      if (parentFolderId) {
        fileMetadata.parents = [parentFolderId];
      }

      const response = await this.drive.files.create({
        requestBody: fileMetadata,
        fields: 'id, name'
      });

      console.log('✅ Folder created:', response.data.name, response.data.id);
      return response.data.id;
    } catch (error: any) {
      console.error('❌ Failed to create folder:', error);
      throw new Error(`Failed to create folder: ${error.message}`);
    }
  }
}

// Export singleton instance
export const googleDriveService = new GoogleDriveService();
export default googleDriveService;
