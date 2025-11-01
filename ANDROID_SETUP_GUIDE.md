# Android Development Setup Guide

Your React Native Android project is missing critical environment setup. Follow these steps:

## Critical Requirements

### 1. **Java Development Kit (JDK)**
- Install JDK 11 or JDK 17
- Download from: https://adoptium.net/ (Temurin is recommended)
- After installation, set `JAVA_HOME` environment variable

**Verify:**
```powershell
java -version
```

### 2. **Android SDK**
- Install Android Studio from: https://developer.android.com/studio
- During installation, ensure:
  - Android SDK is installed
  - Build Tools (version 31.0.0+)
  - API Level 31+ (recommended 33+)
  - Android Emulator

**Add to PATH:**
- Add `%ANDROID_HOME%\platform-tools` to your system PATH
- Add `%ANDROID_HOME%\tools` to your system PATH
- Add `%ANDROID_HOME%\emulator` to your system PATH

**Create ANDROID_HOME environment variable:**
- Set `ANDROID_HOME` to your Android SDK location (typically `C:\Users\YourUsername\AppData\Local\Android\sdk`)

### 3. **Verify ADB Installation**
```powershell
adb version
```

### 4. **Set Environment Variables (Windows)**

Open PowerShell as Administrator:
```powershell
# Set JAVA_HOME
[Environment]::SetEnvironmentVariable("JAVA_HOME", "C:\Program Files\Eclipse Adoptium\jdk-17.0.X", "Machine")

# Set ANDROID_HOME  
[Environment]::SetEnvironmentVariable("ANDROID_HOME", "C:\Users\YourUsername\AppData\Local\Android\sdk", "Machine")

# Add to PATH
$path = [Environment]::GetEnvironmentVariable("Path", "Machine")
$newPath = "$path;$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\tools;$env:ANDROID_HOME\emulator"
[Environment]::SetEnvironmentVariable("Path", $newPath, "Machine")
```

Then restart PowerShell or reload environment:
```powershell
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
```

### 5. **After Setup**

Verify everything is configured:
```powershell
echo $env:JAVA_HOME
echo $env:ANDROID_HOME
where adb
where java
```

### 6. **Start an Emulator**

In Android Studio, open AVD Manager and start an emulator, OR:
```powershell
emulator -list-avds
emulator -avd YourAVDName
```

### 7. **Run the App**

```powershell
npm run android
```

## Troubleshooting

**"'adb' is not recognized"**
- Add `%ANDROID_HOME%\platform-tools` to PATH

**"JAVA_HOME is not set"**
- Set JAVA_HOME to your JDK installation directory

**"No emulators found"**
- Create one in Android Studio → Device Manager → Create Device
- OR connect a physical Android device via USB (enable USB debugging)

**"gradle-wrapper.jar not found"**
- This should be auto-downloaded on first build after JDK is installed
