# Android OAuth Client ID Setup

## Your Device SHA-1 Fingerprint:
```
C5:D0:57:D4:DE:09:AB:14:70:E1:A3:82:18:A8:40:8A:17:BA:B9:B8
```

---

## Step-by-Step Guide:

### 1. Go to Google Cloud Console
Visit: https://console.cloud.google.com/apis/credentials

### 2. Create Android OAuth Client ID

1. Click **"Create Credentials"** → **"OAuth 2.0 Client ID"**

2. Select **"Android"** as Application type

3. Fill in the details:
   - **Name**: `SwiftReach Android` (or any name you prefer)
   - **Package name**: `host.exp.exponent`
     - ⚠️ This is important! For Expo Go, always use `host.exp.exponent`
     - If building standalone APK later, you'll need another with your actual package name
   
   - **SHA-1 certificate fingerprint**: 
     ```
     C5:D0:57:D4:DE:09:AB:14:70:E1:A3:82:18:A8:40:8A:17:BA:B9:B8
     ```

4. Click **"Create"**

5. Copy the **Client ID** that appears (format: `XXXXXXX.apps.googleusercontent.com`)

### 3. Update LoginScreen.jsx

Replace line 64 in `mobile/app/LoginScreen.jsx`:

```javascript
androidClientId: 'YOUR_ANDROID_CLIENT_ID.apps.googleusercontent.com',
```

With your actual Android Client ID:

```javascript
androidClientId: '123456789-abcdefg.apps.googleusercontent.com', // Your Android Client ID
```

### 4. Restart Your App

```bash
# Stop the current Expo server (Ctrl+C)
# Then restart:
npx expo start
```

Press 'a' to reload on Android or shake device to reload.

---

## ✅ Final Configuration

Your `LoginScreen.jsx` should look like:

```javascript
const [request, response, promptAsync] = Google.useAuthRequest({
  webClientId: '13236928397-52f12bmj23t46u83vrnsctvmfsm61bjs.apps.googleusercontent.com',
  androidClientId: 'YOUR_ACTUAL_ANDROID_CLIENT_ID.apps.googleusercontent.com', // Replace this
  scopes: ['profile', 'email'],
  additionalParameters: {
    hd: 'ssct.edu.ph',
  },
});
```

---

## 🧪 Testing

1. Open the app on your Android device
2. Click "Sign in with Google"
3. Select an @ssct.edu.ph account
4. Should successfully log in! ✅

---

## 📝 Notes

- **For Expo Go**: Package name is always `host.exp.exponent`
- **For Production APK**: You'll need a different Client ID with your actual package name from `app.json`
- **SHA-1 Changes**: If you use a different keystore (like for production), you'll need a new SHA-1

---

## 🔧 Troubleshooting

### Error: "Client Id property `androidClientId` must be defined"
- ✅ Fixed! Just add your Android Client ID to LoginScreen.jsx

### "Sign-in cancelled" or immediate close
- Check that package name is `host.exp.exponent`
- Verify SHA-1 fingerprint is correct
- Make sure you created an **Android** type client (not Web)

### "Invalid client ID"
- Double-check you copied the full Client ID including `.apps.googleusercontent.com`
- Make sure there are no extra spaces

### Still getting "Property 'axios' doesn't exist"
- ✅ Fixed! This was a logout error, now resolved
- The app now uses the correct `api` instance

---

## 🎯 Summary

You now have:
- ✅ Web Client ID (already configured)
- ⏳ Android Client ID (add this next)
- 🔧 Fixed axios logout error
- 📱 Ready to test on Android!

Just add the Android Client ID and you're good to go! 🚀

