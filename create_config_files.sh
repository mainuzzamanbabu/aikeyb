#!/bin/bash

# Create index.js
cat > index.js << 'EOF'
import {AppRegistry} from 'react-native';
import App from './src/App';
import {name as appName} from './app.json';

AppRegistry.registerComponent(appName, () => App);
EOF

# Create app.json
cat > app.json << 'EOF'
{
  "name": "AIKeyboardOverlay",
  "displayName": "AI Keyboard Assistant"
}
EOF

# Create babel.config.js
cat > babel.config.js << 'EOF'
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [],
};
EOF

# Create metro.config.js
cat > metro.config.js << 'EOF'
const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

const config = {};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
EOF

# Create .gitignore
cat > .gitignore << 'EOF'
# OSX
.DS_Store

# Xcode
build/
*.pbxuser
!default.pbxuser
*.mode1v3
!default.mode1v3
*.mode2v3
!default.mode2v3
*.perspectivev3
!default.perspectivev3
xcuserdata
*.xccheckout
*.moved-aside
DerivedData
*.hmap
*.ipa
*.xcuserstate
ios/.xcode.env.local

# Android/IntelliJ
build/
.idea
.gradle
local.properties
*.iml
*.hprof
.cxx/
*.keystore
!debug.keystore

# node.js
node_modules/
npm-debug.log
yarn-error.log

# fastlane
fastlane/report.xml
fastlane/Preview.html
fastlane/screenshots
fastlane/test_output

# Bundle artifact
*.jsbundle

# Ruby / CocoaPods
/ios/Pods/
/vendor/bundle/

# Temporary files created by Metro
.metro-health-check*

# testing
/coverage

# Yarn
.yarn/*
!.yarn/patches
!.yarn/plugins
!.yarn/releases
!.yarn/sdks
!.yarn/versions
EOF

# Create .env.development
cat > .env.development << 'EOF'
# Development Environment Variables
# Copy this to .env and add your actual values

GEMINI_API_KEY=your_api_key_here
EOF

# Create README.md
cat > README.md << 'EOF'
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
EOF

echo "Configuration files created successfully!"
