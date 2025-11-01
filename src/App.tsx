import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, StatusBar } from 'react-native';

import HomeScreen from './screens/HomeScreen';
import SettingsScreen from './screens/SettingsScreen';
import OnboardingScreen from './screens/OnboardingScreen';

import { GeminiService } from './services/GeminiService';
import { AccessibilityBridge, TextChangedEvent } from './services/AccessibilityBridge';
import { useConfigStore } from './store/useConfigStore';
import { StorageService } from './services/StorageService';
import { debounce } from './utils/debounce';
import { shouldProcessText } from './utils/textProcessors';

type Screen = 'Onboarding' | 'Home' | 'Settings';

const App = () => {
  const { autoCorrectEnabled } = useConfigStore();
  const [currentScreen, setCurrentScreen] = useState<Screen>('Onboarding');
  
  useEffect(() => {
    initializeApp();
    
    return () => {
      // Cleanup
      AccessibilityBridge.removeAllListeners();
    };
  }, []);
  
  const initializeApp = async () => {
    // Initialize Gemini Service
    await GeminiService.initialize();
    
    // Load settings
    const onboardingCompleted = StorageService.isOnboardingCompleted();
    setCurrentScreen(onboardingCompleted ? 'Home' : 'Onboarding');
    
    // Load saved configurations
    const autoCorrect = StorageService.getAutoCorrectEnabled();
    useConfigStore.getState().setAutoCorrect(autoCorrect);
    
    // Check service status
    const serviceEnabled = await AccessibilityBridge.checkServiceEnabled();
    useConfigStore.getState().setAccessibilityServiceEnabled(serviceEnabled);
    
    // Setup text monitoring with debouncing
    const debouncedHandler = debounce(handleTextChanged, 1000);
    const unsubscribe = AccessibilityBridge.onTextChanged(debouncedHandler);
    
    console.log('App initialized successfully');
  };
  
  const handleTextChanged = async (event: TextChangedEvent) => {
    // Check if auto-correct is enabled
    if (!useConfigStore.getState().autoCorrectEnabled) return;
    
    // Check if Gemini is ready
    if (!GeminiService.isReady()) {
      console.warn('Gemini service not ready');
      return;
    }
    
    // Validate text
    if (!shouldProcessText(event.text)) {
      return;
    }
    
    // Minimum text length for processing
    if (event.text.length < 10) return;
    
    try {
      console.log('Processing text:', event.text.substring(0, 50) + '...');
      
      const result = await GeminiService.autocorrect(event.text);
      
      if (result.hasChanges) {
        console.log('Corrections found, applying...');
        const success = await AccessibilityBridge.modifyText(
          event.viewId,
          result.correctedText
        );
        
        if (success) {
          StorageService.incrementUsageCount();
          useConfigStore.getState().incrementUsage();
        }
      }
    } catch (error) {
      console.error('Auto-correct error:', error);
    }
  };

  const navigation = {
    navigate: (screen: string) => {
      setCurrentScreen(screen as Screen);
    },
    goBack: () => {
      setCurrentScreen('Home');
    },
  };
  
  const renderScreen = () => {
    switch (currentScreen) {
      case 'Onboarding':
        return <OnboardingScreen navigation={navigation as any} />;
      case 'Settings':
        return <SettingsScreen navigation={navigation as any} />;
      case 'Home':
      default:
        return <HomeScreen navigation={navigation as any} />;
    }
  };
  
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      {renderScreen()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});

export default App;
