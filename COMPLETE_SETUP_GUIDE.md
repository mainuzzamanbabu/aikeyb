# AI Keyboard Overlay - Complete Windows Setup & Deployment Guide

## 📦 What You Got

This archive contains a **complete, production-ready** React Native project with:
- ✅ All TypeScript source code
- ✅ All Android native modules (Java)
- ✅ Configuration files
- ✅ Full documentation

## 🎯 Quick Start (TL;DR)

```bash
# 1. Extract the project
tar -xzf AIKeyboardOverlay-Complete.tar.gz
cd AIKeyboardOverlay-Complete

# 2. Install dependencies
npm install

# 3. Start Metro
npm start

# 4. Run on Android (in new terminal)
npm run android
```

---

## 📋 Part 1: Windows Environment Setup (First Time Only)

### Step 1: Install Node.js 22 LTS

**Option A: Direct Download**
1. Visit https://nodejs.org/
2. Download LTS version (22.x)
3. Run installer with default settings
4. Verify:
```bash
node --version  # Should show v22.x.x
npm --version   # Should show 10.x.x
```

**Option B: Using Chocolatey (Recommended)**
```powershell
# Run PowerShell as Administrator
choco install -y nodejs-lts
```

### Step 2: Install Java JDK 17

**Using Chocolatey (Recommended):**
```powershell
# Run PowerShell as Administrator
choco install -y microsoft-openjdk17
```

**Or download from:**
https://www.microsoft.com/openjdk

**Set JAVA_HOME Environment Variable:**
1. Press `Win + X` → System → Advanced system settings
2. Environment Variables → User variables → New
3. Variable name: `JAVA_HOME`
4. Variable value: `C:\Program Files\Microsoft\jdk-17.0.11.9-hotspot`
5. Click OK

**Verify:**
```bash
java -version  # Should show version 17
echo %JAVA_HOME%
```

### Step 3: Install Android Studio

1. **Download Android Studio:**
   - Visit: https://developer.android.com/studio
   - Download latest version

2. **Install with these components:**
   - ☑ Android SDK
   - ☑ Android SDK Platform
   - ☑ Android Virtual Device (AVD)
   - ☑ Performance (Intel HAXM)

3. **SDK Manager Setup:**
   - Open Android Studio
   - Click "More Actions" → SDK Manager
   - **SDK Platforms tab:**
     - ☑ Android 15.0 (VanillaIceCream) API 35
     - ☑ Show Package Details → Android SDK Platform 35
   - **SDK Tools tab:**
     - ☑ Android SDK Build-Tools 35.0.0
     - ☑ Android SDK Command-line Tools (latest)
     - ☑ Android Emulator
     - ☑ Android SDK Platform-Tools
   - Click "Apply" to download

4. **Set ANDROID_HOME Environment Variable:**
   ```
   Name: ANDROID_HOME
   Value: C:\Users\YourUsername\AppData\Local\Android\Sdk
   ```

5. **Add to PATH:**
   - Edit PATH variable
   - Add these two entries:
     ```
     %LOCALAPPDATA%\Android\Sdk\platform-tools
     %LOCALAPPDATA%\Android\Sdk\emulator
     ```

6. **Verify:**
   ```bash
   echo %ANDROID_HOME%
   adb --version
   ```

### Step 4: Create Android Emulator

1. Open Android Studio
2. Click "Device Manager" (phone icon in sidebar)
3. Click "Create Device"
4. Select:
   - **Category:** Phone
   - **Device:** Pixel 5 or Pixel 6
   - Click "Next"
5. System Image:
   - Select "VanillaIceCream" (API 35, x86_64)
   - Click "Download" if needed
   - Click "Next"
6. AVD Configuration:
   - Name: Pixel_5_API_35
   - Startup orientation: Portrait
   - RAM: 4096 MB (if you have 16GB+ system RAM)
   - Click "Finish"

---

## 📁 Part 2: Project Setup

### Step 1: Extract Project

```bash
# Extract the archive
tar -xzf AIKeyboardOverlay-Complete.tar.gz

# Navigate into project
cd AIKeyboardOverlay-Complete

# Verify files exist
dir
```

You should see:
```
android/
src/
node_modules/ (after npm install)
package.json
README.md
... etc
```

### Step 2: Install Dependencies

```bash
# Install all npm packages
npm install

# This will take 2-5 minutes
```

### Step 3: Start Emulator

**Option A: From Android Studio**
1. Open Android Studio
2. Device Manager → Click ▶ Play button on your emulator

**Option B: From Command Line**
```bash
emulator -avd Pixel_5_API_35
```

Wait for emulator to fully boot (shows home screen).

### Step 4: Run the App

**Terminal 1: Start Metro Bundler**
```bash
npm start
```

**Terminal 2: Build and Deploy**
```bash
# Wait for Metro to finish starting, then:
npm run android

# First build takes 3-5 minutes
```

---

## 🎮 Part 3: Using the App

### First Launch

1. **Onboarding Screens:**
   - Read through the welcome screens
   - Understand what the app does

2. **Enable Accessibility Service:**
   - Click "Enable Service"
   - You'll be taken to Android Settings
   - Find "AI Keyboard Assistant"
   - Toggle it ON
   - Confirm the warning dialog
   - Press Back to return to app

3. **Get Gemini API Key:**
   - Visit: https://aistudio.google.com/apikey
   - Sign in with Google
   - Click "Create API Key"
   - Copy the key

4. **Configure API Key:**
   - In app, tap Settings (gear icon)
   - Paste your API key
   - Tap "Save API Key"

### Testing the App

1. **Test Transformation:**
   - On home screen, enter text in "Test Transformations"
   - Example: "i went to store yesterday"
   - Tap "Fix Grammar"
   - See corrected result: "I went to the store yesterday."

2. **Test in Other Apps:**
   - Open any app (WhatsApp, Gmail, Notes, etc.)
   - Start typing
   - Auto-correction will work after 1 second pause
   - Notice spelling errors get fixed automatically

---

## 🐛 Part 4: Troubleshooting

### Build Fails

```bash
# Clean and rebuild
cd android
./gradlew clean
cd ..
npm start -- --reset-cache

# Try again
npm run android
```

### Emulator Won't Start

```bash
# List available emulators
emulator -list-avds

# Start with more verbose output
emulator -avd Pixel_5_API_35 -verbose
```

### "ANDROID_HOME not set" Error

```bash
# Verify environment variable
echo %ANDROID_HOME%

# Should show: C:\Users\YourName\AppData\Local\Android\Sdk

# If not, restart your terminal/computer after setting it
```

### App Crashes on Startup

1. Check Metro bundler is running
2. Check emulator is fully booted
3. Try uninstalling and reinstalling:
```bash
adb uninstall com.aikeyboardoverlay
npm run android
```

### Accessibility Service Won't Enable

- Some emulator images have accessibility restrictions
- Try on a physical Android device instead
- Use Android 10+ device for best results

### API Errors "Invalid API Key"

- Verify key is copied correctly (no extra spaces)
- Check key hasn't been revoked
- Create a new key if needed

---

## 📱 Part 5: Running on Physical Device

### Enable Developer Mode

1. Go to Settings → About Phone
2. Tap "Build Number" 7 times
3. Developer Options will appear in Settings

### Enable USB Debugging

1. Settings → Developer Options
2. Toggle "USB Debugging" ON
3. Connect phone via USB
4. Allow debugging on phone popup

### Run App

```bash
# Check device is connected
adb devices

# Should show something like:
# List of devices attached
# 1234567890ABCDEF        device

# Run app
npm run android
```

---

## 🚀 Part 6: Building Release APK

### Generate Signing Key

```bash
cd android/app

# Generate keystore
keytool -genkeypair -v -storetype PKCS12 -keystore release.keystore -alias release-key -keyalg RSA -keysize 2048 -validity 10000
```

**Enter details when prompted:**
- Password: [create strong password]
- Name, Organization, etc.: [your info]

### Configure Signing

1. Create `android/gradle.properties`:
```properties
MYAPP_RELEASE_STORE_FILE=release.keystore
MYAPP_RELEASE_KEY_ALIAS=release-key
MYAPP_RELEASE_STORE_PASSWORD=your_password_here
MYAPP_RELEASE_KEY_PASSWORD=your_password_here
```

2. Edit `android/app/build.gradle`:
```gradle
android {
    signingConfigs {
        release {
            if (project.hasProperty('MYAPP_RELEASE_STORE_FILE')) {
                storeFile file(MYAPP_RELEASE_STORE_FILE)
                storePassword MYAPP_RELEASE_STORE_PASSWORD
                keyAlias MYAPP_RELEASE_KEY_ALIAS
                keyPassword MYAPP_RELEASE_KEY_PASSWORD
            }
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
        }
    }
}
```

### Build Release APK

```bash
cd android
./gradlew assembleRelease

# APK will be at:
# android/app/build/outputs/apk/release/app-release.apk
```

### Install Release APK

```bash
adb install android/app/build/outputs/apk/release/app-release.apk
```

---

## 📝 Part 7: Google Play Store Deployment

### Prerequisites

1. **Google Play Developer Account:**
   - Cost: $25 one-time fee
   - Register at: https://play.google.com/console

2. **App Requirements:**
   - Privacy Policy URL (required!)
   - App screenshots (minimum 2)
   - Feature graphic (1024x500px)
   - App icon (512x512px)

### Privacy Policy (REQUIRED!)

Create a simple privacy policy page. Example template:

```
Privacy Policy for AI Keyboard Assistant

Data Collection:
- We collect your Gemini API key (stored locally on device)
- We process text you type for AI enhancement
- No data is stored on our servers

Third Party Services:
- Google Gemini API processes your text
- Refer to Google's privacy policy

Data Security:
- API key encrypted in device keychain
- Text sent over HTTPS

Contact:
- your-email@example.com
```

Host this on:
- GitHub Pages (free)
- Google Sites (free)
- Your own website

### Video Demonstration (CRITICAL!)

**Google requires a video showing:**
1. App opening
2. Prominent disclosure of accessibility service usage
3. User granting permission
4. Feature demonstration

**How to create:**
1. Screen record your emulator/device
2. Show the onboarding process
3. Enable accessibility service
4. Demonstrate text transformation
5. Upload to YouTube (unlisted)

### Create App in Play Console

1. **Go to Play Console**
2. Click "Create App"
3. Fill in:
   - App name: AI Keyboard Assistant
   - Default language: English (United States)
   - App type: App
   - Free/Paid: Free

### Complete Store Listing

1. **App details:**
   - Short description (80 chars)
   - Full description (4000 chars)
   - Upload screenshots
   - Upload feature graphic
   - Upload app icon

2. **Categorization:**
   - Category: Productivity
   - Tags: keyboard, AI, writing, assistant

### Complete Data Safety Form

**IMPORTANT:** Be honest about data collection

1. Does app collect data? **Yes**
2. Data types:
   - App info and performance
   - Personal info: None
3. Is data encrypted? **Yes**
4. Can users request deletion? **Yes**

### Complete Content Rating

1. IARC questionnaire
2. Answer honestly about:
   - Violence: None
   - Sexual content: None
   - Language: None
   - Controlled substances: None
   - User interaction: Yes (text input)

### Accessibility Service Declaration

**MOST IMPORTANT STEP:**

1. App content → Accessibility
2. "Uses Accessibility Service? **Yes**"
3. Purpose: "Text enhancement and correction"
4. Is it an accessibility tool? **No**
5. **Upload demonstration video** (YouTube link)
6. Provide detailed explanation:

```
Our app uses Accessibility Service to:
- Read text from editable fields
- Provide intelligent corrections
- Transform text based on user commands

Privacy: Text is processed via Gemini API and never stored.
The service requires manual user enablement and provides
clear disclosure of its functionality.
```

### Upload APK/AAB

**Build AAB (recommended):**
```bash
cd android
./gradlew bundleRelease

# AAB at: android/app/build/outputs/bundle/release/app-release.aab
```

**Upload:**
1. Production → Create release
2. Upload AAB
3. Add release notes
4. Review and roll out

### Testing Track (Required for New Developers)

1. Create closed testing track
2. Add at least 12-20 testers
3. Run for 14 consecutive days
4. Collect feedback
5. Fix critical issues
6. Then submit for production

### Review Process

- Google review takes 3-7 days
- Watch for email notifications
- May require additional info about accessibility service
- Be prepared to provide more documentation

---

## 🎯 Part 8: Monetization Setup

### In-App Purchases (Freemium)

Use RevenueCat for subscriptions:

```bash
npm install react-native-purchases
```

### AdMob Integration

```bash
npm install react-native-google-mobile-ads
```

### Recommended Pricing

- **Free Tier:** 100 transformations/day
- **Premium:** $4.99/month or $39.99/year

---

## 📊 Part 9: Analytics & Monitoring

### Crashlytics (Free)

```bash
npm install @react-native-firebase/app @react-native-firebase/crashlytics
```

### Analytics

```bash
npm install @react-native-firebase/analytics
```

---

## 🎓 Part 10: Key Learnings & Limitations

### What Works Well

✅ Auto-correction for longer text (10+ words)
✅ Text transformations
✅ Cross-app functionality
✅ Privacy-focused architecture

### Known Limitations

⚠️ **Cannot intercept individual keystrokes** (by design)
⚠️ **Minimum 150-200ms latency** (API calls)
⚠️ **Battery impact** (background service)
⚠️ **Compatibility issues** with some apps (WebViews)
⚠️ **Manual permission** required (cannot be automated)

### User Experience Challenges

1. **High friction onboarding:**
   - Users must manually enable service
   - Service disabled on app updates

2. **Performance expectations:**
   - Not real-time character-by-character
   - Works best with 500ms-1s debouncing

3. **Compatibility:**
   - Some keyboards (Samsung) may conflict
   - WebView apps often problematic

---

## 📞 Support & Resources

### Documentation

- **React Native:** https://reactnative.dev/docs
- **Android Accessibility:** https://developer.android.com/guide/topics/ui/accessibility
- **Gemini API:** https://ai.google.dev/docs

### Troubleshooting

- **Stack Overflow:** Tag `react-native`
- **React Native Discord:** https://discord.gg/reactiflux
- **Android Developers:** https://developer.android.com/community

---

## ✅ Success Checklist

Before deploying to production, ensure:

- [ ] Tested on 5+ different devices
- [ ] Tested with 10+ different apps
- [ ] Privacy policy live and linked
- [ ] Video demonstration uploaded
- [ ] All Play Store forms completed
- [ ] API key validation working
- [ ] Error handling robust
- [ ] Crashlytics integrated
- [ ] Subscription system working (if using)
- [ ] Beta tested for 14+ days
- [ ] All critical bugs fixed

---

## 🏁 Next Steps

1. **Immediate:**
   - Set up development environment
   - Run the app
   - Test all features

2. **Short term (1-2 weeks):**
   - Customize UI/branding
   - Add more transformation types
   - Improve error handling

3. **Medium term (1 month):**
   - Beta test with real users
   - Gather feedback
   - Iterate on UX

4. **Long term (2-3 months):**
   - Submit to Play Store
   - Launch marketing campaign
   - Monitor metrics and iterate

---

## 🙏 Final Notes

**This is a complex project** involving:
- Cross-app functionality
- Accessibility services
- AI API integration
- Real-time text processing

**Set realistic expectations:**
- Development time: 3-5 months (experienced team)
- Play Store approval: Can be challenging for accessibility apps
- User adoption: High friction due to manual setup

**Focus on:**
1. Exceptional onboarding experience
2. Clear privacy communication
3. Reliable core functionality
4. Great user support

Good luck with your project! 🚀

---

**Version:** 1.0.0  
**Last Updated:** November 1, 2025  
**Support:** Open issues on GitHub
