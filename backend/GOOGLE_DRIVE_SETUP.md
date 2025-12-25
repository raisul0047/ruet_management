# Google Drive Integration Setup Guide

## Overview
Your application now supports uploading files to Google Drive instead of local storage. This is better for production environments.

## Features
- ✅ Automatic upload to Google Drive
- ✅ Falls back to local storage if Google Drive is not configured
- ✅ Direct download links for students
- ✅ Files are stored in your Google Drive with shareable links
- ✅ No file size limits (Google Drive provides 15GB free)

## Setup Instructions

### Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a project" → "New Project"
3. Enter project name: `RUET-Bimika` (or any name)
4. Click "Create"

### Step 2: Enable Google Drive API

1. In your project, go to **APIs & Services** → **Library**
2. Search for "Google Drive API"
3. Click on it and press **"Enable"**

### Step 3: Create Service Account

1. Go to **APIs & Services** → **Credentials**
2. Click **"Create Credentials"** → **"Service Account"**
3. Fill in details:
   - **Service account name**: `bimika-file-uploader`
   - **Service account ID**: (auto-generated)
   - **Description**: "Service account for uploading course materials"
4. Click **"Create and Continue"**
5. For role, you have options (choose ONE):
   - **Option 1**: Basic → **Owner** (recommended, gives full access)
   - **Option 2**: Basic → **Editor** (if available)
   - **Option 3**: Skip this step (click "Continue" without selecting - will still work)
6. Click **"Continue"** then **"Done"**

### Step 4: Generate Service Account Key

1. Go to **APIs & Services** → **Credentials**
2. Find your service account in the list
3. Click on it (the email address)
4. Go to **"Keys"** tab
5. Click **"Add Key"** → **"Create new key"**
6. Select **JSON** format
7. Click **"Create"**
8. A JSON file will download automatically

### Step 5: Save Credentials File

1. Rename the downloaded file to: `google-credentials.json`
2. Move it to your backend folder: `c:\Users\raisul\Desktop\bimika\backend\google-credentials.json`
3. **Important**: Add this to your `.gitignore` (already done if following standard practices)

### Step 6: Restart Your Application

```bash
npm start
```

You should see:
```
✅ Google Drive API configured successfully
```

## File Structure

```
backend/
├── google-credentials.json   ← Your service account key (NEVER commit to Git!)
├── src/
│   ├── services/
│   │   └── googleDrive.ts     ← Google Drive service
│   └── ...
```

## How It Works

### Upload Flow:
1. Teacher uploads a file
2. Backend checks if Google Drive is configured
3. **If configured**: Upload to Google Drive → Get shareable link → Save to database
4. **If not configured**: Save to local `/uploads` folder (fallback)

### Download Flow:
1. Student clicks download link
2. Browser opens direct Google Drive download link
3. File downloads immediately (no authentication needed)

## Testing

### Without Google Drive (Fallback Mode):
- Files will be saved to `backend/uploads/materials/`
- Links will be: `http://localhost:5000/uploads/materials/file-123.pdf`

### With Google Drive (Production Mode):
- Files will be saved to your Google Drive
- Links will be: `https://drive.google.com/uc?export=download&id=ABC123`

## Security Notes

### ⚠️ IMPORTANT:
1. **Never commit `google-credentials.json` to Git**
2. Add to `.gitignore`:
   ```
   google-credentials.json
   ```
3. Keep the service account key secret
4. Files uploaded are publicly accessible (anyone with link can view)
5. For production, consider adding access controls

## Troubleshooting

### "Google Drive is not configured"
- Check if `google-credentials.json` exists in backend folder
- Verify the JSON file is valid (open in text editor)
- Make sure Google Drive API is enabled in Cloud Console

### "Failed to upload to Google Drive"
- Check internet connection
- Verify service account has Drive API access
- Check Cloud Console → APIs & Services → Dashboard for errors
- Application will fallback to local storage automatically

### "Permission denied"
- Make sure service account has proper roles
- Re-download credentials and replace the file

## Additional Features (Optional)

### Create a Dedicated Folder:
You can create a folder in your Google Drive for all course materials:

1. Create folder manually in Google Drive
2. Get folder ID from URL: `https://drive.google.com/drive/folders/[FOLDER_ID_HERE]`
3. Add to your upload code (already prepared in the service)

### Monitor Usage:
- Check Google Drive → Storage to see usage
- Free tier: 15GB storage
- Upgrade to Google One if needed

## Benefits of Google Drive

✅ **Reliability**: Google's infrastructure  
✅ **Scalability**: No server storage limits  
✅ **Speed**: Fast global CDN  
✅ **Cost**: Free up to 15GB, then $1.99/month for 100GB  
✅ **Accessibility**: Direct download links work everywhere  
✅ **Backup**: Files are automatically backed up by Google  

## Next Steps

1. Follow the setup instructions above
2. Restart your application
3. Upload a test file as a teacher
4. Verify students can download from Google Drive
5. Monitor your Google Drive storage usage

---

**Need Help?**
- [Google Drive API Documentation](https://developers.google.com/drive/api/v3/about-sdk)
- [Service Account Guide](https://cloud.google.com/iam/docs/service-accounts)
