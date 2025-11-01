import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import { Button, Surface } from 'react-native-paper';
import { AccessibilityBridge } from '../services/AccessibilityBridge';
import { StorageService } from '../services/StorageService';

const { width } = Dimensions.get('window');

interface OnboardingScreenProps {
  navigation: any;
}

const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ navigation }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    {
      title: 'Welcome to AI Keyboard Assistant',
      description:
        'Your intelligent writing companion that works across all your apps.',
      illustration: '✨',
    },
    {
      title: 'Auto-Correction',
      description:
        'Automatically fix spelling errors as you type, powered by advanced AI.',
      illustration: '✏️',
    },
    {
      title: 'Text Transformation',
      description:
        'Transform your text instantly - make it professional, casual, or convert to email format.',
      illustration: '🔄',
    },
    {
      title: 'Works Everywhere',
      description:
        'Use AI assistance in any app - messaging, email, social media, and more.',
      illustration: '📱',
    },
    {
      title: 'Enable Accessibility Service',
      description:
        'To work across apps, we need accessibility permission. This allows us to read and modify text in any app.',
      illustration: '🔓',
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleEnableService();
    }
  };

  const handleSkip = () => {
    StorageService.setOnboardingCompleted(true);
    navigation.navigate('Home');
  };

  const handleEnableService = async () => {
    try {
      AccessibilityBridge.openAccessibilitySettings();
    } catch (error) {
      console.warn('Could not open accessibility settings:', error);
    }
    StorageService.setOnboardingCompleted(true);
    
    // Navigate to home after a short delay
    setTimeout(() => {
      navigation.navigate('Home');
    }, 1000);
  };

  const currentStepData = steps[currentStep];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Progress Indicators */}
        <View style={styles.progressContainer}>
          {steps.map((_, index) => (
            <View
              key={index}
              style={[
                styles.progressDot,
                index === currentStep && styles.progressDotActive,
              ]}
            />
          ))}
        </View>

        {/* Main Content */}
        <Surface style={styles.card}>
          <Text style={styles.illustration}>{currentStepData.illustration}</Text>
          <Text style={styles.title}>{currentStepData.title}</Text>
          <Text style={styles.description}>{currentStepData.description}</Text>
        </Surface>

        {/* Important Notice for Last Step */}
        {currentStep === steps.length - 1 && (
          <Surface style={styles.noticeCard}>
            <Text style={styles.noticeTitle}>⚠️ Important</Text>
            <Text style={styles.noticeText}>
              We take your privacy seriously. Your text is only processed through
              the Gemini API and is never stored on our servers.
            </Text>
          </Surface>
        )}

        {/* Navigation Buttons */}
        <View style={styles.buttonContainer}>
          {currentStep < steps.length - 1 ? (
            <>
              <Button
                mode="text"
                onPress={handleSkip}
                style={styles.skipButton}
              >
                Skip
              </Button>
              <Button
                mode="contained"
                onPress={handleNext}
                style={styles.nextButton}
              >
                Next
              </Button>
            </>
          ) : (
            <Button
              mode="contained"
              onPress={handleEnableService}
              style={styles.finishButton}
            >
              Enable Service
            </Button>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 40,
    gap: 8,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ddd',
  },
  progressDotActive: {
    backgroundColor: '#6200EE',
    width: 24,
  },
  card: {
    padding: 30,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 2,
    backgroundColor: 'white',
  },
  illustration: {
    fontSize: 80,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
    color: '#333',
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    lineHeight: 24,
  },
  noticeCard: {
    marginTop: 20,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#FFF3E0',
    elevation: 1,
  },
  noticeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#E65100',
  },
  noticeText: {
    fontSize: 14,
    color: '#5D4037',
    lineHeight: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 40,
    gap: 12,
  },
  skipButton: {
    flex: 1,
  },
  nextButton: {
    flex: 2,
  },
  finishButton: {
    flex: 1,
  },
});

export default OnboardingScreen;
