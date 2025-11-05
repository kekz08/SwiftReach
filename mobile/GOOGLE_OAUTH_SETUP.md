# Google Sign-In Setup Guide

## Overview
This app uses Google OAuth 2.0 for authentication with domain restriction to **@ssct.edu.ph** accounts only.

## Prerequisites
- Expo development environment
- Google Cloud Console account
- Access to your project's configuration

## Step 1: Create Google OAuth 2.0 Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Google+ API** or **Google People API**
4. Go to **Credentials** > **Create Credentials** > **OAuth 2.0 Client ID**

### Create credentials for each platform:

#### For Android:
1. Application type: **Android**
2. Package name: `com.yourcompany.Swift2` (or your actual package name)
3. Get your SHA-1 certificate fingerprint:
   ```bash
   # For development:
   cd android
   ./gradlew signingReport
   
   # Or use keytool:
   keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android
   ```
4. Add the SHA-1 fingerprint to the credential
5. Copy the **Client ID** that's generated

#### For iOS:
1. Application type: **iOS**
2. Bundle ID: `com.yourcompany.Swift2` (or your actual bundle ID)
3. Copy the **Client ID** that's generated

#### For Web (required for Expo Go):
1. Application type: **Web application**
2. Add authorized redirect URIs:
   - `https://auth.expo.io/@your-expo-username/Swift2`
3. Copy the **Client ID** that's generated

## Step 2: Configure Domain Restriction (Optional but Recommended)

In Google Cloud Console:
1. Go to **OAuth consent screen**
2. Under **Scopes**, add:
   - `userinfo.email`
   - `userinfo.profile`
3. Under **Domain Verification**, add `ssct.edu.ph`

**Note:** The app already validates the domain on both frontend and backend, so this step is optional.

## Step 3: Update Mobile App Configuration

### Option 1: Using Environment Variables (Recommended)

1. Create a `.env` file in the mobile folder:
```env
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your_web_client_id.apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=your_android_client_id.apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=your_ios_client_id.apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID=your_expo_client_id.apps.googleusercontent.com
```

2. Install expo-constants if not already installed:
```bash
npx expo install expo-constants
```

### Option 2: Direct Configuration

Update `mobile/app/LoginScreen.jsx` line 62-66:
```javascript
const [request, response, promptAsync] = Google.useAuthRequest({
  expoClientId: 'YOUR_EXPO_CLIENT_ID_HERE',
  iosClientId: 'YOUR_IOS_CLIENT_ID_HERE',
  androidClientId: 'YOUR_ANDROID_CLIENT_ID_HERE',
  webClientId: 'YOUR_WEB_CLIENT_ID_HERE',
  scopes: ['profile', 'email'],
  additionalParameters: {
    hd: 'ssct.edu.ph', // Domain restriction
  },
});
```

## Step 4: Install Required Packages

Make sure these packages are installed:

```bash
cd mobile
npx expo install expo-auth-session expo-web-browser expo-crypto
```

## Step 5: Update app.json

Ensure your `app.json` has the correct scheme:

```json
{
  "expo": {
    "scheme": "swift2",
    "plugins": ["expo-web-browser"]
  }
}
```

## Step 6: Test the Implementation

1. Run the app:
   ```bash
   npx expo start
   ```

2. Test with an @ssct.edu.ph account:
   - Click "Sign in with Google"
   - Select/enter an SSCT email
   - Verify successful login

3. Test with a non-SSCT account:
   - Should show error: "Only SSCT accounts (@ssct.edu.ph) are allowed"

## Backend Implementation

The backend is already configured to:
- Accept Google authentication at `/api/auth/google`
- Validate @ssct.edu.ph domain
- Create new users automatically on first sign-in
- Generate Sanctum authentication tokens

### How it works:

1. **Frontend** validates domain on client side
2. **Backend** receives Google token and validates domain again
3. If user exists → login
4. If user doesn't exist → create account with Google info
5. Returns auth token to mobile app

## Security Features

✅ Double validation (frontend + backend)
✅ Domain restriction to @ssct.edu.ph only
✅ Auto-account creation for valid SSCT users
✅ Secure token generation using Laravel Sanctum
✅ Email auto-verification for Google users

## Troubleshooting

### "Google Sign-In failed"
- Check if all client IDs are correctly configured
- Verify package name/bundle ID matches Google Console
- Ensure redirect URIs are correct

### "Only SSCT accounts allowed" for valid account
- Check if email exactly matches @ssct.edu.ph
- Verify domain validation isn't too strict

### "Authentication failed" after selecting account
- Check backend logs for detailed error
- Verify backend route is accessible
- Test backend endpoint directly

## Testing Endpoints

Test the backend directly:

```bash
curl -X POST http://localhost:8000/api/auth/google \
  -H "Content-Type: application/json" \
  -d '{
    "googleToken": "test_token",
    "userInfo": {
      "email": "test@ssct.edu.ph",
      "name": "Test User",
      "id": "12345"
    }
  }'
```

Expected response:
```json
{
  "status": "success",
  "message": "Account created and logged in successfully",
  "data": {
    "token": "...",
    "user": {
      "id": 1,
      "username": "test",
      "fullName": "Test User",
      "email": "test@ssct.edu.ph",
      "role": "user"
    }
  }
}
```

## Notes

- Users logging in via Google will have random passwords stored
- Contact information will default to "Not Specified" and can be updated later
- All Google users are auto-verified (email_verified_at is set automatically)
- The `google_id` field stores the Google user ID for future reference

