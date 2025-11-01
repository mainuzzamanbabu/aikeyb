import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Button, Card, Switch, Text, TextInput, ActivityIndicator } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AccessibilityBridge } from '../services/AccessibilityBridge';
import { GeminiService } from '../services/GeminiService';
import { useConfigStore } from '../store/useConfigStore';
import { StorageService } from '../services/StorageService';

const HomeScreen = ({ navigation }: any) => {
  const [isServiceEnabled, setIsServiceEnabled] = useState(false);
  const [testText, setTestText] = useState('');
  const [transformedText, setTransformedText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const { 
    autoCorrectEnabled, 
    setAutoCorrect, 
    apiKeyConfigured,
    usageCount,
  } = useConfigStore();
  
  useEffect(() => {
    checkServiceStatus();
    checkApiKey();
  }, []);
  
  const checkServiceStatus = async () => {
    const enabled = await AccessibilityBridge.checkServiceEnabled();
    setIsServiceEnabled(enabled);
  };
  
  const checkApiKey = async () => {
    const key = await StorageService.getApiKey();
    useConfigStore.getState().setApiKeyConfigured(!!key);
  };
  
  const handleEnableService = () => {
    AccessibilityBridge.openAccessibilitySettings();
  };
  
  const testTransformation = async (type: 'grammar' | 'professional' | 'casual') => {
    if (!apiKeyConfigured) {
      Alert.alert(
        'API Key Required',
        'Please configure your Gemini API key in settings first.',
        [{ text: 'Go to Settings', onPress: () => navigation.navigate('Settings') }]
      );
      return;
    }
    
    if (!testText.trim()) {
      Alert.alert('Error', 'Please enter some text to transform');
      return;
    }
    
    setIsProcessing(true);
    try {
      const result = await GeminiService.transformText(testText, { type });
      setTransformedText(result);
      StorageService.incrementUsageCount();
      useConfigStore.getState().incrementUsage();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to transform text');
    } finally {
      setIsProcessing(false);
    }
  };
  
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Service Status Card */}
        <Card style={styles.card}>
          <Card.Title title="Service Status" />
          <Card.Content>
            <View style={styles.statusRow}>
              <Text>Accessibility Service:</Text>
              <Text style={isServiceEnabled ? styles.enabled : styles.disabled}>
                {isServiceEnabled ? '● Enabled' : '○ Disabled'}
              </Text>
            </View>
            <View style={styles.statusRow}>
              <Text>API Configured:</Text>
              <Text style={apiKeyConfigured ? styles.enabled : styles.disabled}>
                {apiKeyConfigured ? '● Yes' : '○ No'}
              </Text>
            </View>
            {!isServiceEnabled && (
              <Button 
                mode="contained" 
                onPress={handleEnableService}
                style={styles.button}
              >
                Enable Service
              </Button>
            )}
            {!apiKeyConfigured && (
              <Button 
                mode="outlined" 
                onPress={() => navigation.navigate('Settings')}
                style={styles.button}
              >
                Configure API Key
              </Button>
            )}
          </Card.Content>
        </Card>
        
        {/* Features Card */}
        <Card style={styles.card}>
          <Card.Title title="Features" />
          <Card.Content>
            <View style={styles.switchRow}>
              <Text>Auto-Correct</Text>
              <Switch 
                value={autoCorrectEnabled} 
                onValueChange={(value) => {
                  setAutoCorrect(value);
                  StorageService.setAutoCorrectEnabled(value);
                }} 
              />
            </View>
            <Text style={styles.hint}>
              Automatically fix spelling errors as you type
            </Text>
          </Card.Content>
        </Card>
        
        {/* Usage Stats */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.statsLabel}>Today's Transformations</Text>
            <Text style={styles.statsValue}>{usageCount}</Text>
          </Card.Content>
        </Card>
        
        {/* Test Transformations Card */}
        <Card style={styles.card}>
          <Card.Title title="Test Transformations" />
          <Card.Content>
            <TextInput
              label="Enter text to test"
              value={testText}
              onChangeText={setTestText}
              multiline
              numberOfLines={4}
              mode="outlined"
              style={styles.input}
            />
            <View style={styles.buttonRow}>
              <Button 
                mode="outlined" 
                onPress={() => testTransformation('grammar')}
                style={styles.testButton}
                disabled={isProcessing}
              >
                Fix Grammar
              </Button>
              <Button 
                mode="outlined" 
                onPress={() => testTransformation('professional')}
                style={styles.testButton}
                disabled={isProcessing}
              >
                Professional
              </Button>
              <Button 
                mode="outlined" 
                onPress={() => testTransformation('casual')}
                style={styles.testButton}
                disabled={isProcessing}
              >
                Casual
              </Button>
            </View>
            {isProcessing && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" />
                <Text>Processing...</Text>
              </View>
            )}
            {transformedText && !isProcessing && (
              <View style={styles.result}>
                <Text style={styles.resultLabel}>Result:</Text>
                <Text style={styles.resultText}>{transformedText}</Text>
              </View>
            )}
          </Card.Content>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scrollContent: { padding: 16 },
  card: { marginBottom: 16, elevation: 2 },
  statusRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between',
    marginBottom: 12,
    alignItems: 'center',
  },
  enabled: { color: '#4CAF50', fontWeight: 'bold' },
  disabled: { color: '#F44336', fontWeight: 'bold' },
  switchRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  hint: { fontSize: 12, color: '#666', marginTop: 4 },
  button: { marginTop: 12 },
  buttonRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between',
    marginTop: 16,
    gap: 8,
  },
  testButton: { flex: 1 },
  input: { marginBottom: 8 },
  result: { 
    marginTop: 16, 
    padding: 16, 
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  resultLabel: { fontWeight: 'bold', marginBottom: 8, color: '#2E7D32' },
  resultText: { fontSize: 15, lineHeight: 22 },
  loadingContainer: {
    marginTop: 16,
    alignItems: 'center',
    gap: 8,
  },
  statsLabel: { fontSize: 14, color: '#666', marginBottom: 4 },
  statsValue: { fontSize: 32, fontWeight: 'bold', color: '#6200EE' },
});

export default HomeScreen;
