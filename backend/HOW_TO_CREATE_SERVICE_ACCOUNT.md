# How to Create a Google Service Account - Detailed Guide

## What is a Service Account?
A Service Account is like a "robot user" that your application uses to access Google Drive without requiring human login. It's perfect for server applications.

---

## Step-by-Step Instructions

### Step 1: Go to Google Cloud Console
1. Open your browser
2. Go to: **https://console.cloud.google.com/**
3. Sign in with your Google account (use `bimika.ruet21@gmail.com` or any Gmail account)

---

### Step 2: Create a New Project
1. At the top of the page, you'll see **"Select a project"** dropdown
2. Click on it
3. Click **"NEW PROJECT"** button (top right)
4. Enter project details:
   - **Project name**: `RUET-Bimika` (or anything you like)
   - **Organization**: Leave as "No organization"
5. Click **"CREATE"**
6. Wait 10-20 seconds for project creation
7. Make sure your new project is selected (check top bar shows "RUET-Bimika")

---

### Step 3: Enable Google Drive API
1. In the left sidebar, click on **"APIs & Services"**
2. Click **"Library"** (or go to: https://console.cloud.google.com/apis/library)
3. In the search box, type: **"Google Drive API"**
4. Click on **"Google Drive API"** from results
5. Click the blue **"ENABLE"** button
6. Wait a few seconds until you see "API enabled"
7. ✅ Done! You should see "Google Drive API" is now enabled

---

### Step 4: Create Service Account (THE MAIN PART)

#### 4.1 - Navigate to Service Accounts
1. In the left sidebar, click **"APIs & Services"**
2. Click **"Credentials"**
3. At the top, click **"+ CREATE CREDENTIALS"** button
4. From the dropdown, select **"Service account"**

#### 4.2 - Service Account Details (Page 1)
You'll see a form with 3 sections. Fill in the first section:

**Service account details:**
- **Service account name**: `bimika-file-uploader`
  - This is just a friendly name for you to recognize it
- **Service account ID**: `bimika-file-uploader` (auto-filled)
  - This will become part of the email address
- **Service account description**: `Service account for uploading course materials to Google Drive`

Click **"CREATE AND CONTINUE"** (blue button at bottom)

#### 4.3 - Grant Permissions (Page 2)
Now you need to give permissions:

**Select a role:**
1. Click on the **"Select a role"** dropdown
2. You have several options (choose ONE):

   **Option 1 - Basic Editor (Easiest):**
   - In the filter box, type: **"Editor"**
   - Look for: **"Basic" → "Editor"**
   - Click to select it
   
   **Option 2 - Owner (If Editor not available):**
   - In the filter box, type: **"Owner"**
   - Look for: **"Basic" → "Owner"**
   - Click to select it
   
   **Option 3 - Service Account User:**
   - Type: **"Service Account"**
   - Select: **"Service Accounts" → "Service Account User"**
   
   **Option 4 - Custom (Most Specific):**
   - Type: **"Storage Admin"**
   - Look under **"Cloud Storage"** or **"Storage"** category
   - Select: **"Storage Admin"**

3. **Can't find any role?** No problem!
   - You can skip this step (click "CONTINUE" without selecting anything)
   - The service account will still work, just with limited default permissions
   - You can add permissions later if needed

Click **"CONTINUE"**

#### 4.4 - Grant Users Access (Page 3)
This is optional - you can skip this:
- Just click **"DONE"** (you can leave both fields empty)

✅ Your service account is now created!

---

### Step 5: Generate and Download the Key (JSON File)

#### 5.1 - Find Your Service Account
1. You should now see your service account in the list
2. It will look like: `bimika-file-uploader@ruet-bimika-xxxxx.iam.gserviceaccount.com`
3. Click on the **email address** (the blue clickable link)

#### 5.2 - Create a Key
1. You'll see tabs at the top: **DETAILS, PERMISSIONS, KEYS, LOGS, METRICS**
2. Click on **"KEYS"** tab
3. Click **"ADD KEY"** button
4. Select **"Create new key"**

#### 5.3 - Download JSON
1. A dialog appears: "Create private key for [your-service-account]"
2. Select **"JSON"** (should be selected by default)
3. Click **"CREATE"**
4. A JSON file will automatically download to your Downloads folder
5. The filename will be something like: `ruet-bimika-xxxxx-yyyyy.json`

⚠️ **IMPORTANT**: You'll see a warning message:
> "This key can be used to authenticate as this service account. Keep it confidential."

This is normal. Just click "OK" or close the dialog.

---

### Step 6: Save the Credentials File

#### 6.1 - Rename the File
1. Go to your **Downloads** folder
2. Find the JSON file you just downloaded (something like `ruet-bimika-123456-abcdef.json`)
3. **Rename it** to exactly: `google-credentials.json`

#### 6.2 - Move to Your Project
1. Copy or move `google-credentials.json`
2. Paste it into your backend folder:
   ```
   c:\Users\raisul\Desktop\bimika\backend\google-credentials.json
   ```

Your folder structure should look like:
```
bimika/
├── backend/
│   ├── google-credentials.json  ← The file you just saved
│   ├── src/
│   ├── package.json
│   └── ...
├── frontend/
└── ...
```

---

### Step 7: Verify the File

Open `google-credentials.json` in a text editor. It should look like this:

```json
{
  "type": "service_account",
  "project_id": "ruet-bimika-xxxxx",
  "private_key_id": "abc123...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "bimika-file-uploader@ruet-bimika-xxxxx.iam.gserviceaccount.com",
  "client_id": "123456789...",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  ...
}
```

✅ If it looks like this, you're good!

---

### Step 8: Restart Your Application

1. Stop your current server (Ctrl+C in terminal)
2. Restart with:
   ```bash
   npm start
   ```

3. Look for this message in the console:
   ```
   ✅ Google Drive API configured successfully
   Server running on port 5000
   ```

If you see this, **you're done!** 🎉

---

## What to Expect After Setup

### In the Console/Terminal:
When a teacher uploads a file, you'll see:
```
📤 Uploading to Google Drive...
✅ Uploaded to Google Drive: 1AbC2DeF3GhI4JkL5MnO6PqR
```

### In Your Google Drive:
1. Go to: https://drive.google.com/
2. You'll see uploaded files appear in "My Drive"
3. Each file will have a shareable link

### For Students:
When they click download, they'll get a direct download link like:
```
https://drive.google.com/uc?export=download&id=1AbC2DeF3GhI4JkL5MnO6PqR
```

---

## Troubleshooting

### ❌ "Google Drive: No credentials file found"
**Solution**: 
- Check if `google-credentials.json` exists in the `backend/` folder (not inside `src/`)
- Make sure the filename is exactly `google-credentials.json` (not `.json.example`)
- Verify you're in the correct directory

### ❌ "Failed to initialize Google Drive"
**Solution**:
- Open `google-credentials.json` in text editor
- Make sure it's valid JSON (starts with `{` and ends with `}`)
- Check if you downloaded the correct file
- Try creating a new key and downloading again

### ❌ "Permission denied" or "403 Forbidden"
**Solution**:
- Go back to Google Cloud Console
- Click on your service account
- Check "PERMISSIONS" tab
- The service account might not have enough permissions
- Try these solutions:

**Solution A - Add IAM Role:**
1. Go to **IAM & Admin** → **IAM** (in left sidebar)
2. Find your service account email in the list
3. Click the pencil/edit icon
4. Click **"ADD ANOTHER ROLE"**
5. Search for and add: **"Owner"** or **"Editor"** or **"Service Account User"**
6. Click **"SAVE"**

**Solution B - Make Files Public:**
- The Google Drive service is configured to make files publicly accessible
- If you still get errors, ensure the service account has proper API access
- Try re-creating the service account with "Owner" role

**Solution C - Enable Domain-Wide Delegation (Advanced):**
- Only needed if you want to access other users' files
- For this project, you don't need this

### ❌ Server crashes on startup
**Solution**:
- Check the JSON file for syntax errors
- Try removing the file temporarily to see if server starts (will fallback to local storage)
- Re-download credentials if file seems corrupted

---

## Security Notes

### ⚠️ NEVER Share These Files:
- `google-credentials.json` - Contains private keys
- Anyone with this file can access your Google Drive as this service account

### ✅ Already Protected:
- Added to `.gitignore` - won't be committed to Git
- Keep it only on your local machine or secure server

### 🔒 Best Practices:
- Don't commit to GitHub/GitLab
- Don't share in Discord/Slack
- Don't email it
- Store securely on your server only

---

## Visual Checklist

Use this to verify each step:

- [ ] Created Google Cloud Project
- [ ] Project name: `RUET-Bimika` (or similar)
- [ ] Enabled Google Drive API
- [ ] Created Service Account named `bimika-file-uploader`
- [ ] Granted "Editor" role to service account
- [ ] Generated JSON key
- [ ] Downloaded JSON file
- [ ] Renamed to `google-credentials.json`
- [ ] Moved to `backend/` folder
- [ ] File contains `"type": "service_account"`
- [ ] File contains `"private_key": "-----BEGIN PRIVATE KEY-----"`
- [ ] Restarted server
- [ ] Saw "✅ Google Drive API configured successfully"

---

## Next Steps After Setup

1. **Test Upload**:
   - Login as teacher
   - Go to a course
   - Upload a test PDF
   - Check if it uploads to Google Drive

2. **Test Download**:
   - Login as student
   - Find the uploaded file
   - Click download
   - Verify it downloads directly from Google Drive

3. **Check Your Drive**:
   - Go to https://drive.google.com/
   - See your uploaded course materials

4. **Monitor Storage**:
   - Free tier: 15GB
   - Check: Google Drive → Storage settings

---

## Need More Help?

### Official Documentation:
- [Google Cloud Console](https://console.cloud.google.com/)
- [Service Accounts Overview](https://cloud.google.com/iam/docs/service-accounts)
- [Google Drive API Quickstart](https://developers.google.com/drive/api/quickstart/nodejs)

### Common Questions:

**Q: Do I need a credit card?**
A: No! The free tier is sufficient for educational use.

**Q: Will students need Google accounts?**
A: No! Files are publicly accessible with the link.

**Q: Can I use my personal Gmail?**
A: Yes! Any Gmail account works.

**Q: How much storage do I get?**
A: 15GB free, then $1.99/month for 100GB if needed.

**Q: Can I delete files from Drive later?**
A: Yes! Either manually in Google Drive or through the application.

---

**Setup Time**: 10-15 minutes  
**Difficulty**: Easy - just follow the steps!  
**Cost**: Free (15GB included)

🎉 **You're all set! Happy uploading!**
