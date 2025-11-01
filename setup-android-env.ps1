# Setup Environment Variables for Android Development

# 1. Add adb to PATH if not already there
$adbPath = "C:\Program Files\VirtualTablet Server\adb"
$currentPath = [Environment]::GetEnvironmentVariable("Path", "Machine")

if ($currentPath -notlike "*$adbPath*") {
    $newPath = "$currentPath;$adbPath"
    [Environment]::SetEnvironmentVariable("Path", $newPath, "Machine")
    Write-Host "Added adb to PATH"
} else {
    Write-Host "adb already in PATH"
}

# 2. Check and set JAVA_HOME
$javaHome = [Environment]::GetEnvironmentVariable("JAVA_HOME", "Machine")
if ($null -eq $javaHome) {
    # Try to find Java installation
    $javaPath = Get-ChildItem -Path "C:\Program Files" -Filter java.exe -Recurse -ErrorAction SilentlyContinue 2>&1 | Select-Object -First 1
    if ($javaPath) {
        $javaHome = Split-Path (Split-Path $javaPath.FullName)
        [Environment]::SetEnvironmentVariable("JAVA_HOME", $javaHome, "Machine")
        Write-Host "Set JAVA_HOME to: $javaHome"
    } else {
        Write-Host "Java not found in Program Files. Ensure JDK is installed."
    }
}

# 3. Reload environment for current session
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
$env:JAVA_HOME = [Environment]::GetEnvironmentVariable("JAVA_HOME", "Machine")

Write-Host "Environment setup complete!"
Write-Host "adb: $(adb version 2>&1 | Select-Object -First 1)"
Write-Host "java: $(java -version 2>&1 | Select-Object -First 1)"
