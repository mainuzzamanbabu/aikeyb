#!/bin/bash

# Create HomeScreen
cat > src/screens/HomeScreen.tsx << 'EOF'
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
EOF

# Create SettingsScreen
cat > src/screens/SettingsScreen.tsx << 'EOF'
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Button, TextInput, Card, Text, Divider, List } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StorageService } from '../services/StorageService';
import { GeminiService } from '../services/GeminiService';
import { useConfigStore } from '../store/useConfigStore';

const SettingsScreen = () => {
  const [apiKey, setApiKey] = useState('');
  const [saving, setSaving] = useState(false);
  const { setApiKeyConfigured } = useConfigStore();
  
  useEffect(() => {
    loadApiKey();
  }, []);
  
  const loadApiKey = async () => {
    const key = await StorageService.getApiKey();
    if (key) {
      setApiKey(key);
    }
  };
  
  const saveApiKey = async () => {
    if (!apiKey.trim()) {
      Alert.alert('Error', 'Please enter a valid API key');
      return;
    }
    
    setSaving(true);
    try {
      await StorageService.setApiKey(apiKey.trim());
      await GeminiService.initialize();
      setApiKeyConfigured(true);
      Alert.alert('Success', 'API key saved successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save API key');
    } finally {
      setSaving(false);
    }
  };
  
  const clearApiKey = () => {
    Alert.alert(
      'Clear API Key',
      'Are you sure you want to remove your API key?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await StorageService.clearApiKey();
            setApiKey('');
            setApiKeyConfigured(false);
            Alert.alert('Success', 'API key cleared');
          },
        },
      ]
    );
  };
  
  const clearAllData = () => {
    Alert.alert(
      'Clear All Data',
      'This will remove all settings and history. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            StorageService.clearAll();
            setApiKey('');
            Alert.alert('Success', 'All data cleared');
          },
        },
      ]
    );
  };
  
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* API Configuration */}
        <Card style={styles.card}>
          <Card.Title title="Gemini API Configuration" />
          <Card.Content>
            <Text style={styles.info}>
              Get your free API key from:
            </Text>
            <Text style={styles.link}>
              https://aistudio.google.com/apikey
            </Text>
            <TextInput
              label="Gemini API Key"
              value={apiKey}
              onChangeText={setApiKey}
              secureTextEntry
              mode="outlined"
              style={styles.input}
              right={<TextInput.Icon icon="key" />}
            />
            <Button 
              mode="contained" 
              onPress={saveApiKey}
              disabled={!apiKey || saving}
              loading={saving}
            >
              {apiKey && !saving ? 'Update API Key' : 'Save API Key'}
            </Button>
            {apiKey && (
              <Button 
                mode="text" 
                onPress={clearApiKey}
                style={styles.clearButton}
              >
                Clear API Key
              </Button>
            )}
          </Card.Content>
        </Card>
        
        {/* Data Management */}
        <Card style={styles.card}>
          <Card.Title title="Data Management" />
          <Card.Content>
            <List.Item
              title="Clear History"
              description="Remove cached text history"
              left={props => <List.Icon {...props} icon="history" />}
              onPress={() => {
                StorageService.clearHistory();
                Alert.alert('Success', 'History cleared');
              }}
            />
            <Divider />
            <List.Item
              title="Reset Usage Counter"
              description="Reset daily usage statistics"
              left={props => <List.Icon {...props} icon="counter" />}
              onPress={() => {
                StorageService.resetUsageCount();
                useConfigStore.getState().resetUsage();
                Alert.alert('Success', 'Usage counter reset');
              }}
            />
            <Divider />
            <List.Item
              title="Clear All Data"
              description="Remove all settings and data"
              left={props => <List.Icon {...props} icon="delete-forever" />}
              onPress={clearAllData}
              titleStyle={{ color: '#F44336' }}
            />
          </Card.Content>
        </Card>
        
        {/* About */}
        <Card style={styles.card}>
          <Card.Title title="About" />
          <Card.Content>
            <Text style={styles.appName}>AI Keyboard Overlay</Text>
            <Text style={styles.version}>Version 1.0.0</Text>
            <Text style={styles.description}>
              An intelligent text enhancement tool powered by Google Gemini AI.
              Works across all your apps to improve your writing.
            </Text>
          </Card.Content>
        </Card>
        
        {/* Privacy Notice */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.privacyTitle}>🔒 Privacy First</Text>
            <Text style={styles.privacyText}>
              Your text is processed through Gemini API and is never stored on our servers.
              Your API key is stored securely on your device.
            </Text>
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
  input: { marginBottom: 16, marginTop: 8 },
  info: { fontSize: 14, color: '#666', marginBottom: 4 },
  link: { fontSize: 12, color: '#6200EE', marginBottom: 16 },
  clearButton: { marginTop: 8 },
  appName: { fontSize: 20, fontWeight: 'bold', marginBottom: 4 },
  version: { fontSize: 14, color: '#666', marginBottom: 12 },
  description: { fontSize: 14, color: '#666', lineHeight: 20 },
  privacyTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
  privacyText: { fontSize: 14, color: '#666', lineHeight: 20 },
});

export default SettingsScreen;
EOF

echo "React Native screens created successfully!"
