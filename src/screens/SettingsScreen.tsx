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
