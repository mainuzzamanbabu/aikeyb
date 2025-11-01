import { MMKV } from 'react-native-mmkv';
import * as Keychain from 'react-native-keychain';

const storage = new MMKV({
  id: 'ai-keyboard-storage',
  encryptionKey: 'ai-keyboard-encryption-key-v1',
});

export const StorageService = {
  // API Key (secure storage in keychain)
  async setApiKey(key: string): Promise<void> {
    try {
      await Keychain.setGenericPassword('gemini_api_key', key, {
        accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED,
        service: 'ai.keyboard.overlay',
      });
      console.log('API key saved securely');
    } catch (error) {
      console.error('Failed to save API key:', error);
      throw error;
    }
  },
  
  async getApiKey(): Promise<string | null> {
    try {
      const credentials = await Keychain.getGenericPassword({
        service: 'ai.keyboard.overlay',
      });
      return credentials ? credentials.password : null;
    } catch (error) {
      console.error('Failed to retrieve API key:', error);
      return null;
    }
  },
  
  async clearApiKey(): Promise<void> {
    try {
      await Keychain.resetGenericPassword({
        service: 'ai.keyboard.overlay',
      });
    } catch (error) {
      console.error('Failed to clear API key:', error);
    }
  },
  
  // App Settings
  setAutoCorrectEnabled(enabled: boolean): void {
    storage.set('autoCorrect', enabled);
  },
  
  getAutoCorrectEnabled(): boolean {
    return storage.getBoolean('autoCorrect') ?? true;
  },
  
  setGrammarCheckEnabled(enabled: boolean): void {
    storage.set('grammarCheck', enabled);
  },
  
  getGrammarCheckEnabled(): boolean {
    return storage.getBoolean('grammarCheck') ?? true;
  },
  
  setPredictionEnabled(enabled: boolean): void {
    storage.set('prediction', enabled);
  },
  
  getPredictionEnabled(): boolean {
    return storage.getBoolean('prediction') ?? false;
  },
  
  // Custom Prompts
  setCustomPrompts(prompts: Array<{name: string; prompt: string}>): void {
    storage.set('customPrompts', JSON.stringify(prompts));
  },
  
  getCustomPrompts(): Array<{name: string; prompt: string}> {
    const data = storage.getString('customPrompts');
    return data ? JSON.parse(data) : [];
  },
  
  addCustomPrompt(name: string, prompt: string): void {
    const prompts = this.getCustomPrompts();
    prompts.push({ name, prompt });
    this.setCustomPrompts(prompts);
  },
  
  removeCustomPrompt(index: number): void {
    const prompts = this.getCustomPrompts();
    prompts.splice(index, 1);
    this.setCustomPrompts(prompts);
  },
  
  // Usage Statistics
  incrementUsageCount(): void {
    const current = storage.getNumber('usageCount') ?? 0;
    storage.set('usageCount', current + 1);
  },
  
  getUsageCount(): number {
    return storage.getNumber('usageCount') ?? 0;
  },
  
  resetUsageCount(): void {
    storage.set('usageCount', 0);
  },
  
  // User History Cache (for predictions)
  addToHistory(text: string): void {
    const history = this.getHistory();
    history.unshift(text);
    
    // Keep only last 100 entries
    if (history.length > 100) {
      history.splice(100);
    }
    
    storage.set('textHistory', JSON.stringify(history));
  },
  
  getHistory(): string[] {
    const data = storage.getString('textHistory');
    return data ? JSON.parse(data) : [];
  },
  
  clearHistory(): void {
    storage.delete('textHistory');
  },
  
  // Onboarding
  setOnboardingCompleted(completed: boolean): void {
    storage.set('onboardingCompleted', completed);
  },
  
  isOnboardingCompleted(): boolean {
    return storage.getBoolean('onboardingCompleted') ?? false;
  },
  
  // Clear all data
  clearAll(): void {
    storage.clearAll();
  },
};
