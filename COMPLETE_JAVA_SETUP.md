# ⚠️ Complete Java 17 Installation

## Current Status
- ✅ JDK 17 installer downloaded to: `C:\Users\Sayed Ahmed\AppData\Local\Temp\jdk17.msi`
- ⚠️ Installation requires Administrator privileges

## Step-by-Step Installation

### 1. Install Java 17 (As Administrator)

**Option A: Using the downloaded file**
```powershell
# Right-click PowerShell and select "Run as Administrator"
Start-Process msiexec.exe -ArgumentList "/i `"$env:TEMP\jdk17.msi`" /qn ADDLOCAL=FeatureMain,FeatureEnvironment,FeatureJavaHome" -Wait
```

**Option B: Manual installation**
1. Navigate to: `C:\Users\Sayed Ahmed\AppData\Local\Temp\`
2. Double-click `jdk17.msi`
3. Follow the installation wizard
4. Make sure to check "Set JAVA_HOME" during installation

**Option C: Use winget (if available)**
```powershell
# Run as Administrator
winget install Microsoft.OpenJDK.17
```

### 2. Verify Installation

After installation, run:
```powershell
# Find where Java 17 was installed
where java

# Or check specific locations:
dir "C:\Program Files\Microsoft\jdk-*"
dir "C:\Program Files\Eclipse Adoptium\jdk-*"  
dir "C:\Program Files\Java\jdk-*"
```

### 3. Update Your Project

Once you find the JDK 17 installation path (e.g., `C:\Program Files\Microsoft\jdk-17.0.9.0-hotspot`), update:

**File:** `android\gradle.properties`

Change:
```properties
org.gradle.java.home=C:/Program Files/Java/jre1.8.0_461
```

To (use YOUR actual path with forward slashes):
```properties
org.gradle.java.home=C:/Program Files/Microsoft/jdk-17.0.9.0-hotspot
```

### 4. Test the Build

```powershell
cd d:\Myproject\AIKeyboardOverlay-Complete\AIKeyboardOverlay-Complete\android
.\gradlew.bat clean
```

## Quick Update Script (Run After Installing JDK 17)

```powershell
# Find JDK 17 installation
$jdk17 = @(
    "C:\Program Files\Microsoft\jdk-17*",
    "C:\Program Files\Eclipse Adoptium\jdk-17*",
    "C:\Program Files\Java\jdk-17*"
) | ForEach-Object { Get-Item $_ -ErrorAction SilentlyContinue } | Select-Object -First 1

if ($jdk17) {
    Write-Host "✅ Found JDK 17: $($jdk17.FullName)"
    
    # Test it
    & "$($jdk17.FullName)\bin\java.exe" -version
    
    # Update gradle.properties
    $propsFile = "d:\Myproject\AIKeyboardOverlay-Complete\AIKeyboardOverlay-Complete\android\gradle.properties"
    $javaPath = $jdk17.FullName.Replace('\', '/')
    
    $content = Get-Content $propsFile -Raw
    if ($content -match "org\.gradle\.java\.home=") {
        $content = $content -replace "org\.gradle\.java\.home=.*", "org.gradle.java.home=$javaPath"
    } else {
        $content += "`norg.gradle.java.home=$javaPath"
    }
    
    Set-Content $propsFile $content
    Write-Host "✅ Updated gradle.properties with JDK 17 path"
    Write-Host "`nNow run: cd android; .\gradlew.bat clean"
} else {
    Write-Host "❌ JDK 17 not found. Please install it first using one of the methods above."
    Write-Host "Downloaded installer is at: $env:TEMP\jdk17.msi"
}
```

## Alternative: Use Java 8 with Older AGP

If you cannot install Java 17, I can downgrade the Android Gradle Plugin to version 4.1.x which works with Java 8, but this limits Android SDK support to API 29.

Let me know which approach you prefer!
