# 🚀 Quick Start Guide - AI Keyboard Overlay

This guide will help you set up and run the AI Keyboard Overlay application on a new machine after cloning the repository.

## Prerequisites

Ensure you have the following installed:

1. **Node.js** (v18 or higher)
   - Download: https://nodejs.org/
   - Verify: `node --version`

2. **Java Development Kit 17** (Required for React Native 0.73+)
   - Download Microsoft OpenJDK 17: https://learn.microsoft.com/en-us/java/openjdk/download
   - Recommended path: `C:\Program Files\Microsoft\jdk-17.0.9.8-hotspot`
   - Verify: `java -version` (should show version 17)

3. **Android Studio** (Latest version)
   - Download: https://developer.android.com/studio
   - During installation, ensure you install:
     - Android SDK
     - Android SDK Platform (API 34)
     - Android SDK Build-Tools
     - Android Virtual Device (AVD)

4. **Git**
   - Download: https://git-scm.com/

## Step-by-Step Setup

### 1️⃣ Clone the Repository

```powershell
git clone https://github.com/mainuzzamanbabu/aikeyb.git
cd aikeyb
```

### 2️⃣ Install Node Dependencies

```powershell
npm install
```

This installs all required packages including:
- React Native 0.73.2
- React Native Paper (UI components)
- Google Generative AI SDK
- Zustand (state management)
- Other dependencies

### 3️⃣ Set Environment Variables

**For each terminal session, run:**

```powershell
$env:JAVA_HOME = "C:\Program Files\Microsoft\jdk-17.0.9.8-hotspot"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
```

**Note:** Replace the paths if your installations are in different locations.

#### Optional: Set System-Wide (Permanent)

To avoid setting variables every time:

1. Press `Win + X` → Select "System"
2. Click "Advanced system settings"
3. Click "Environment Variables"
4. Under "System Variables", add:
   - Variable: `JAVA_HOME`, Value: `C:\Program Files\Microsoft\jdk-17.0.9.8-hotspot`
   - Variable: `ANDROID_HOME`, Value: `C:\Users\YOUR_USERNAME\AppData\Local\Android\Sdk`
5. Add to PATH: `%ANDROID_HOME%\platform-tools`

### 4️⃣ Create/Start Android Emulator

#### Using Android Studio:
1. Open Android Studio
2. Click "More Actions" → "Virtual Device Manager"
3. Create a new device or start an existing one
   - Recommended: Pixel 3a with API 34 (Android 14)

#### Using Command Line:
```powershell
# List available emulators
emulator -list-avds

# Start emulator
emulator -avd Pixel_3a_API_34
```

Verify the emulator is running:
```powershell
adb devices
```
Should show: `emulator-5554    device`

### 5️⃣ Start Metro Bundler

Open a **new terminal** window:

```powershell
cd path\to\aikeyb
npm start
```

Keep this terminal running. You should see:
```
Welcome to Metro v0.80.12
Fast - Scalable - Integrated
```

### 6️⃣ Build and Install the App

Open **another new terminal** window:

```powershell
cd path\to\aikeyb

# Set environment variables
$env:JAVA_HOME = "C:\Program Files\Microsoft\jdk-17.0.9.8-hotspot"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"

# Build and install
npx react-native run-android
```

**First build:** 5-10 minutes (downloads dependencies)  
**Subsequent builds:** 1-2 minutes

### 7️⃣ Verify Success

You should see:
```
BUILD SUCCESSFUL in Xs
Installing APK 'app-debug.apk'...
Installed on 1 device
```

The app will automatically launch on your emulator!

## Quick Commands Reference

```powershell
# Install dependencies
npm install

# Start Metro bundler (Terminal 1)
npm start

# Run on Android (Terminal 2, Metro must be running)
npx react-native run-android

# Alternative: All-in-one command
npm run android

# Clean build (if needed)
cd android
.\gradlew.bat clean
cd ..

# Stop Gradle daemons
cd android
.\gradlew.bat --stop
cd ..

# Clear Metro cache
npx react-native start --reset-cache

# Reload app in emulator
# Press R twice quickly in the emulator window
```

## Troubleshooting

### ❌ "adb: command not found"
**Solution:** Add Android SDK platform-tools to PATH:
```powershell
$env:PATH += ";$env:LOCALAPPDATA\Android\Sdk\platform-tools"
```

### ❌ "Unable to load script" / Red error screen
**Solution:** Ensure Metro bundler is running:
```powershell
npm start
```
Then press `R` twice in the emulator to reload.

### ❌ Gradle build hangs or fails
**Solution 1:** Stop Gradle daemons:
```powershell
cd android
.\gradlew.bat --stop
cd ..
```

**Solution 2:** Clean build directories:
```powershell
cd android
Remove-Item -Recurse -Force .gradle, build, app\build -ErrorAction SilentlyContinue
cd ..
```

Then rebuild:
```powershell
npx react-native run-android
```

### ❌ "SDK location not found"
**Solution:** Verify `ANDROID_HOME` is set correctly:
```powershell
echo $env:ANDROID_HOME
# Should show: C:\Users\YOUR_USERNAME\AppData\Local\Android\Sdk
```

Ensure the directory exists and contains the SDK.

### ❌ Java version issues
**Solution:** Ensure Java 17 is installed and active:
```powershell
$env:JAVA_HOME = "C:\Program Files\Microsoft\jdk-17.0.9.8-hotspot"
java -version
# Should show: openjdk version "17.0.x"
```

### ❌ "No emulators found"
**Solution:** Start an Android emulator or connect a physical device via USB.

### ❌ Build fails with "react-native-screens" or navigation errors
**Solution:** These dependencies were removed. The app uses a simplified navigation. Just rebuild:
```powershell
npm install
npx react-native run-android
```

## Development Workflow

1. Keep Metro bundler running (`npm start`)
2. Make code changes in your editor
3. Save files
4. App reloads automatically (Fast Refresh)
5. Or press `R` twice in emulator to manually reload

## Project Structure

```
aikeyb/
├── android/              # Android native code
│   ├── app/             # Main application
│   │   ├── src/main/    # Java/Kotlin source
│   │   └── build.gradle # App build config
│   └── build.gradle     # Root build config
├── src/                 # React Native source
│   ├── screens/         # UI screens
│   ├── services/        # Business logic
│   ├── store/           # State management
│   ├── utils/           # Utilities
│   └── App.tsx          # Root component
├── package.json         # Dependencies
└── app.json            # App metadata
```

## Next Steps After Running

1. **Configure API Key:** Open the app → Settings → Enter your Google Gemini API key
2. **Enable Service:** Settings → Enable Accessibility Service
3. **Test Features:** Try the autocorrect functionality

## Performance Tips

- **First build is slow:** Gradle downloads dependencies (~5-10 min)
- **Speed up builds:** Don't clean unless necessary
- **Fast Refresh:** Enabled by default for instant updates
- **Debug Mode:** Current setup runs in debug mode with live reloading

## System Requirements

- **OS:** Windows 10/11
- **RAM:** 8GB minimum, 16GB recommended
- **Storage:** 10GB free space (for Android SDK and build cache)
- **CPU:** Multi-core processor recommended

## Key Environment Variables

| Variable | Value | Purpose |
|----------|-------|---------|
| `JAVA_HOME` | `C:\Program Files\Microsoft\jdk-17.0.9.8-hotspot` | Java 17 location |
| `ANDROID_HOME` | `%LOCALAPPDATA%\Android\Sdk` | Android SDK location |
| `PATH` | Include `%ANDROID_HOME%\platform-tools` | adb and Android tools |

---

**Estimated Setup Time:** 30-45 minutes (first time)  
**Subsequent Runs:** 2-5 minutes

**Need help?** Check the [React Native documentation](https://reactnative.dev/docs/environment-setup) or create an issue on GitHub.
