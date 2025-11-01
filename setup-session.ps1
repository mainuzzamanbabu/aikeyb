# Quick Environment Setup for Current Terminal Session
# Run this in PowerShell whenever you start a new terminal for development

# Add adb to PATH
$env:Path += ";C:\Program Files\VirtualTablet Server\adb"

# Set JAVA_HOME
$env:JAVA_HOME = "C:\Program Files\Java\jre1.8.0_461"

# Set ANDROID_HOME (update this to your actual Android SDK location if different)
# Default Android Studio installation locations:
# $env:ANDROID_HOME = "C:\Users\$env:USERNAME\AppData\Local\Android\sdk"  # Common location
# $env:ANDROID_HOME = "C:\Android\sdk"  # Alternative location

# Add Android tools to PATH
# $env:Path += ";$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\tools;$env:ANDROID_HOME\emulator"

Write-Host "✅ Environment variables set for current session:" -ForegroundColor Green
Write-Host "PATH includes adb: $("$env:Path" -like "*VirtualTablet*")" -ForegroundColor Cyan
Write-Host "JAVA_HOME: $env:JAVA_HOME" -ForegroundColor Cyan

# Test commands
Write-Host "`nTesting tools:" -ForegroundColor Green
try {
    $javaVer = java -version 2>&1 | Select-Object -First 1
    Write-Host "✅ Java: $javaVer" -ForegroundColor Green
} catch {
    Write-Host "❌ Java not found" -ForegroundColor Red
}

try {
    $adbVer = adb version 2>&1 | Select-Object -First 1
    Write-Host "✅ ADB: $adbVer" -ForegroundColor Green
} catch {
    Write-Host "❌ ADB not found" -ForegroundColor Red
}

Write-Host "`n💡 Tip: For permanent setup, set these environment variables in System Properties:" -ForegroundColor Yellow
Write-Host "   JAVA_HOME = C:\Program Files\Java\jre1.8.0_461" -ForegroundColor Gray
Write-Host "   ANDROID_HOME = [Your Android SDK Path]" -ForegroundColor Gray
Write-Host "   PATH += C:\Program Files\VirtualTablet Server\adb" -ForegroundColor Gray
