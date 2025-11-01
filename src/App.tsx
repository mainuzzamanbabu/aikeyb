import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider as PaperProvider, MD3LightTheme } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';

import HomeScreen from './screens/HomeScreen';
import SettingsScreen from './screens/SettingsScreen';
import OnboardingScreen from './screens/OnboardingScreen';

import { GeminiService } from './services/GeminiService';
import { AccessibilityBridge, TextChangedEvent } from './services/AccessibilityBridge';
import { useConfigStore } from './store/useConfigStore';
import { StorageService } from './services/StorageService';
import { debounce } from './utils/debounce';
import { shouldProcessText } from './utils/textProcessors';

export type RootStackParamList = {
  Onboarding: undefined;
  Home: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// Custom theme
const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#6200EE',
    secondary: '#03DAC6',
  },
};

const App = () => {
  const { autoCorrectEnabled } = useConfigStore();
  const [initialRoute, setInitialRoute] = React.useState<'Onboarding' | 'Home'>('Onboarding');
  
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
    setInitialRoute(onboardingCompleted ? 'Home' : 'Onboarding');
    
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
  
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <NavigationContainer>
          <Stack.Navigator 
            initialRouteName={initialRoute}
            screenOptions={{
              headerStyle: {
                backgroundColor: '#6200EE',
              },
              headerTintColor: '#fff',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            }}
          >
            <Stack.Screen 
              name="Onboarding" 
              component={OnboardingScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="Home" 
              component={HomeScreen}
              options={{ 
                title: 'AI Keyboard Assistant',
                headerRight: () => null,
              }}
            />
            <Stack.Screen 
              name="Settings" 
              component={SettingsScreen}
              options={{ title: 'Settings' }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </PaperProvider>
    </SafeAreaProvider>
  );
};

export default App;
