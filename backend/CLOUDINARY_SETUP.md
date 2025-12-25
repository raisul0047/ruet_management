# Cloudinary Setup Guide (Easiest Cloud Storage Solution)

## Why Cloudinary?
- ✅ **Free tier**: 25GB storage, 25GB bandwidth/month
- ✅ **Easy setup**: Just 3 credentials (no complex OAuth)
- ✅ **Direct links**: Students can download directly
- ✅ **Fast CDN**: Global delivery network
- ✅ **No quota issues**: Unlike Google Drive service accounts

---

## Setup Steps (5 minutes)

### Step 1: Create Free Account
1. Go to: **https://cloudinary.com/users/register_free**
2. Fill in:
   - **Email**: `bimika.ruet21@gmail.com` (or any email)
   - **Password**: (create a password)
   - **Cloud name**: `ruet-bimika` (or anything you like - this is important!)
3. Click **"Create Account"**
4. Verify your email

### Step 2: Get Your Credentials
1. After login, you'll see your **Dashboard**
2. Look for **"Product Environment Credentials"** section
3. You'll see three values:
   ```
   Cloud Name: ruet-bimika (or whatever you chose)
   API Key: 123456789012345
   API Secret: abcdefghijklmnopqrstuv
   ```
4. **Copy these three values**

### Step 3: Add to Your .env File
1. Open: `c:\Users\raisul\Desktop\bimika\backend\.env`
2. Add these lines at the bottom:
   ```env
   # Cloudinary Cloud Storage
   CLOUDINARY_CLOUD_NAME=ruet-bimika
   CLOUDINARY_API_KEY=your_api_key_here
   CLOUDINARY_API_SECRET=your_api_secret_here
   ```
3. Replace with your actual values
4. Save the file

### Step 4: Restart Server
```bash
npm start
```

You should see:
```
✅ Cloudinary configured successfully
```

---

## Example .env File

```env
# Database
MONGODB_URI=mongodb://localhost:27017/bimika

# JWT
JWT_SECRET=your-secret-key-here

# Email
EMAIL_SERVICE=gmail
EMAIL_USER=bimika.ruet21@gmail.com
EMAIL_PASSWORD=your-app-password

# Cloudinary (Add these)
CLOUDINARY_CLOUD_NAME=ruet-bimika
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=abcdefghijklmnopqrstuv
```

---

## What You Get

### File Links Before:
```
http://localhost:5000/uploads/materials/file-123.pdf
```
❌ Only works on your computer

### File Links After (Cloudinary):
```
https://res.cloudinary.com/ruet-bimika/raw/upload/v1234567890/materials/file-abc.pdf
```
✅ Works from anywhere in the world!

---

## Benefits

| Feature | Local Storage | Google Drive | Cloudinary |
|---------|--------------|--------------|------------|
| Setup Difficulty | Easy | Hard (Service Account issues) | Easy |
| Free Storage | Limited by disk | 15GB (with issues) | 25GB |
| Free Bandwidth | Unlimited local | Limited | 25GB/month |
| Direct Downloads | ❌ Need your server | ✅ Yes | ✅ Yes |
| Global CDN | ❌ No | ✅ Yes | ✅ Yes |
| Works Offline | ❌ No | ✅ Yes | ✅ Yes |

---

## Need Help?

### Cloudinary Dashboard:
- **URL**: https://console.cloudinary.com/
- View all uploaded files
- Check storage usage
- Monitor bandwidth

### Free Tier Limits:
- **Storage**: 25GB
- **Bandwidth**: 25GB/month
- **Transformations**: 25,000/month
- **Perfect for educational projects!**

---

## Alternative: Keep Using Local Storage

If you don't want to use Cloudinary, **local storage is fine** for development!

The system automatically saves files locally in:
```
c:\Users\raisul\Desktop\bimika\backend\uploads\materials\
```

**Pros of local storage:**
- No setup needed
- Unlimited storage (your disk)
- No monthly limits

**Cons:**
- Files only accessible when server is running
- Can't share links outside your network
- Need ngrok or similar for remote access

---

**Recommendation**: Use Cloudinary - it's much easier than Google Drive for this use case!
