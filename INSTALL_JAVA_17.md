# Install Java 17 for Android Development

## Problem
Android Gradle Plugin 7+ requires Java 11 or higher. You currently have Java 8.

## Solution: Install Java 17 (LTS)

### Option 1: Using Installer (Recommended)

1. **Download Java 17:**
   - Go to: https://adoptium.net/temurin/releases/
   - Select: **Version: 17 (LTS)**, **Operating System: Windows**, **Architecture: x64**
   - Click: **Download .msi installer**

2. **Install Java 17:**
   - Run the downloaded `.msi` file
   - Follow the installation wizard
   - **Important:** Check the option to "Set JAVA_HOME variable" during installation

3. **Verify Installation:**
   ```powershell
   # Check if Java 17 is installed
   & "C:\Program Files\Eclipse Adoptium\jdk-17*\bin\java.exe" -version
   ```

### Option 2: Using Chocolatey (if you have it)

```powershell
# Run as Administrator
choco install temurin17
```

### Option 3: Using winget (Windows Package Manager)

```powershell
# Run as Administrator  
winget install EclipseAdoptium.Temurin.17.JDK
```

## After Installation

### Update gradle.properties

Once Java 17 is installed, update the path in:
`android/gradle.properties`

Change this line:
```properties
org.gradle.java.home=C:/Program Files/Java/jre1.8.0_461
```

To (adjust path based on actual installation):
```properties
org.gradle.java.home=C:/Program Files/Eclipse Adoptium/jdk-17.0.9.9-hotspot
```

Or find the exact path:
```powershell
dir "C:\Program Files\Eclipse Adoptium" | Select-Object Name
```

### Verify Everything Works

```powershell
cd d:\Myproject\AIKeyboardOverlay-Complete\AIKeyboardOverlay-Complete\android
.\gradlew.bat clean
```

## Quick Manual Setup Script

Run this **after** installing Java 17:

```powershell
# Find Java 17 installation
$jdk17 = Get-ChildItem "C:\Program Files" -Recurse -Filter "jdk-17*" -Directory -ErrorAction SilentlyContinue | Select-Object -First 1

if ($jdk17) {
    Write-Host "✅ Found JDK 17 at: $($jdk17.FullName)"
    
    # Update gradle.properties
    $gradleProps = "d:\Myproject\AIKeyboardOverlay-Complete\AIKeyboardOverlay-Complete\android\gradle.properties"
    $content = Get-Content $gradleProps -Raw
    $content = $content -replace "org\.gradle\.java\.home=.*", "org.gradle.java.home=$($jdk17.FullName.Replace('\', '/'))"
    Set-Content $gradleProps $content
    
    Write-Host "✅ Updated gradle.properties"
} else {
    Write-Host "❌ JDK 17 not found. Please install it first."
}
```

## Alternative: Downgrade Android Gradle Plugin

If you prefer to keep Java 8, you can downgrade to AGP 4.1.x, but this limits your Android SDK support.

---

**Recommended:** Install Java 17 for the best compatibility with modern Android development.
