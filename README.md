# AI Keyboard Overlay

An intelligent text enhancement tool powered by Google Gemini AI that works across all your Android apps.

## Features

- ✨ **Auto-Correction**: Automatically fix spelling errors as you type
- 🔄 **Text Transformation**: Transform text to professional, casual, or email format
- 📝 **Grammar Check**: Fix grammatical errors intelligently
- 🌐 **Works Everywhere**: Functions across all apps on your device
- 🔒 **Privacy First**: Text processed through Gemini API, never stored

## Prerequisites

- Node.js 18+ 
- Java JDK 17
- Android Studio with SDK 35
- Windows 10/11 (for this setup guide)

## Setup Instructions

### 1. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 2. Android Setup

Make sure you have:
- Android Studio installed
- Android SDK 35 installed
- ANDROID_HOME environment variable set
- Android emulator or physical device ready

### 3. Get Gemini API Key

1. Visit https://aistudio.google.com/apikey
2. Create a free API key
3. You'll enter this in the app settings later

### 4. Run the App

\`\`\`bash
# Start Metro bundler
npm start

# In another terminal, run Android
npm run android
\`\`\`

### 5. Enable Accessibility Service

1. Open the app
2. Complete onboarding
3. When prompted, enable the Accessibility Service
4. Navigate to Settings > Accessibility > AI Keyboard Assistant
5. Toggle ON

### 6. Configure API Key

1. Open app settings
2. Enter your Gemini API key
3. Save

## Project Structure

\`\`\`
AIKeyboardOverlay/
├── android/              # Android native code
│   └── app/
│       └── src/
│           └── main/
│               ├── java/
│               │   └── com/aikeyboardoverlay/
│               │       ├── accessibility/   # Accessibility Service
│               │       └── modules/         # React Native Bridge
│               └── res/                     # Android resources
├── src/                  # React Native code
│   ├── screens/          # App screens
│   ├── services/         # Business logic
│   ├── store/            # State management
│   └── utils/            # Utilities
└── package.json
\`\`\`

## Troubleshooting

### Service Not Working

1. Ensure Accessibility Service is enabled
2. Try disabling and re-enabling the service
3. Restart the app

### API Errors

1. Verify API key is correct
2. Check internet connection
3. Ensure you haven't exceeded API quota

### Build Errors

\`\`\`bash
# Clean build
cd android
./gradlew clean
cd ..
npm start -- --reset-cache
\`\`\`

## Development

\`\`\`bash
# Run linter
npm run lint

# Run tests
npm test

# Build release APK
cd android
./gradlew assembleRelease
\`\`\`

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.
