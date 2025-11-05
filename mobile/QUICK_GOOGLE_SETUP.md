# Quick Google Sign-In Setup (Expo Version)

## 🚀 Simple 3-Step Setup

For Expo development, you **only need a Web Client ID**. No complex Android/iOS setup required!

---

## Step 1: Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Navigate to: **APIs & Services** → **Credentials**
4. Click **"Create Credentials"** → **"OAuth 2.0 Client ID"**
5. If prompted, configure OAuth consent screen first:
   - User Type: **External**
   - App name: **SwiftReach** (or your app name)
   - User support email: Your SSCT email
   - Developer contact: Your SSCT email
   - Click **Save and Continue**
   - Scopes: Add `userinfo.email` and `userinfo.profile`
   - Test users: Add your @ssct.edu.ph email
   - Click **Save and Continue**

6. Back to **Credentials**, click **"Create Credentials"** → **"OAuth 2.0 Client ID"**:
   - Application type: **Web application**
   - Name: **SwiftReach Web Client**
   - Authorized redirect URIs: Add these:
     ```
     https://auth.expo.io/@anonymous/Swift2
     https://localhost
     ```
   - Click **Create**

7. **Copy the Client ID** (looks like: `123456789-abcdefg.apps.googleusercontent.com`)

---

## Step 2: Add Client ID to Your App

Open `mobile/app/LoginScreen.jsx` and replace line 64:

```javascript
webClientId: '123456789-abcdefg.apps.googleusercontent.com', // ← Paste your Client ID here
```

**Full example:**
```javascript
const [request, response, promptAsync] = Google.useAuthRequest({
  webClientId: '123456789-abcdefg.apps.googleusercontent.com', // Your actual Client ID
  scopes: ['profile', 'email'],
  additionalParameters: {
    hd: 'ssct.edu.ph',
  },
});
```

---

## Step 3: Test It!

1. Start the app:
   ```bash
   npx expo start
   ```

2. Open on your device or emulator

3. Click **"Sign in with Google"**

4. Try with an **@ssct.edu.ph** account:
   - ✅ Should work and log you in

5. Try with a **non-SSCT** account (like @gmail.com):
   - ❌ Should show: "Only SSCT accounts are allowed"

---

## ✅ That's It!

You're done! The app will now:
- ✅ Allow Google Sign-In for @ssct.edu.ph users
- ✅ Block all other email domains
- ✅ Auto-create accounts for new SSCT users
- ✅ Auto-verify email addresses

---

## 🔧 Troubleshooting

### "Sign in with Google button doesn't work"
- Make sure you pasted the correct Web Client ID
- Check that redirect URIs include `https://auth.expo.io/@anonymous/Swift2`

### "Google sign-in screen closes immediately"
- Your Client ID might be incorrect
- Check Google Cloud Console → Credentials → Your Web Client

### "Only SSCT accounts allowed" for valid email
- This is correct behavior! Only @ssct.edu.ph emails work
- Make sure the test email actually ends with @ssct.edu.ph

### "Request failed" or "Network error"
- Make sure your Laravel backend is running (`php artisan serve`)
- Check the API URL in `mobile/app/config/axios.js`
- Verify backend route exists: `php artisan route:list | Select-String "auth/google"`

---

## 📱 For Production Builds (Later)

When you're ready to build standalone APK/IPA:

### Android (Production APK):
1. Generate upload keystore:
   ```bash
   npx expo prebuild
   cd android
   ./gradlew signingReport
   ```
2. Create **Android** OAuth Client ID with SHA-1 fingerprint
3. Add `androidClientId` to LoginScreen.jsx

### iOS (Production IPA):
1. Get your bundle identifier from `app.json`
2. Create **iOS** OAuth Client ID with bundle ID
3. Add `iosClientId` to LoginScreen.jsx

**But for now, just use the Web Client ID for development!** 🎉

---

## 🎯 Your SHA-1 Fingerprint (Save This)

If you need it later for Android production:
```
C5:D0:57:D4:DE:09:AB:14:70:E1:A3:82:18:A8:40:8A:17:BA:B9:B8
```

---

## Need More Help?

See the full detailed guide: `GOOGLE_OAUTH_SETUP.md`

