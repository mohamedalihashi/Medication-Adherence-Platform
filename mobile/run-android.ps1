# Run Mid Care on Android emulator or connected phone.
Set-Location $PSScriptRoot

$sdk = "$env:LOCALAPPDATA\Android\Sdk"
if (-not (Test-Path $sdk)) {
  Write-Host ""
  Write-Host "Android SDK not found." -ForegroundColor Yellow
  Write-Host "Open Android Studio -> SDK Manager and install the Android SDK first."
  Write-Host "Expected path: $sdk"
  Write-Host ""
  exit 1
}

flutter config --android-sdk $sdk
flutter run -d android
