import { create } from 'zustand';

export interface CustomPrompt {
  id: string;
  name: string;
  prompt: string;
  createdAt: number;
}

interface ConfigState {
  // API Configuration
  apiKeyConfigured: boolean;
  setApiKeyConfigured: (configured: boolean) => void;
  
  // Feature Toggles
  autoCorrectEnabled: boolean;
  setAutoCorrect: (enabled: boolean) => void;
  
  grammarCheckEnabled: boolean;
  setGrammarCheck: (enabled: boolean) => void;
  
  predictionEnabled: boolean;
  setPrediction: (enabled: boolean) => void;
  
  // Service Status
  accessibilityServiceEnabled: boolean;
  setAccessibilityServiceEnabled: (enabled: boolean) => void;
  
  overlayPermissionGranted: boolean;
  setOverlayPermissionGranted: (granted: boolean) => void;
  
  // Custom Prompts
  customPrompts: CustomPrompt[];
  setCustomPrompts: (prompts: CustomPrompt[]) => void;
  addCustomPrompt: (name: string, prompt: string) => void;
  removeCustomPrompt: (id: string) => void;
  
  // Usage Statistics
  usageCount: number;
  incrementUsage: () => void;
  resetUsage: () => void;
  
  // UI State
  showOnboarding: boolean;
  setShowOnboarding: (show: boolean) => void;
}

export const useConfigStore = create<ConfigState>((set) => ({
  // API Configuration
  apiKeyConfigured: false,
  setApiKeyConfigured: (configured) => set({ apiKeyConfigured: configured }),
  
  // Feature Toggles
  autoCorrectEnabled: true,
  setAutoCorrect: (enabled) => set({ autoCorrectEnabled: enabled }),
  
  grammarCheckEnabled: true,
  setGrammarCheck: (enabled) => set({ grammarCheckEnabled: enabled }),
  
  predictionEnabled: false,
  setPrediction: (enabled) => set({ predictionEnabled: enabled }),
  
  // Service Status
  accessibilityServiceEnabled: false,
  setAccessibilityServiceEnabled: (enabled) => 
    set({ accessibilityServiceEnabled: enabled }),
  
  overlayPermissionGranted: false,
  setOverlayPermissionGranted: (granted) => 
    set({ overlayPermissionGranted: granted }),
  
  // Custom Prompts
  customPrompts: [],
  setCustomPrompts: (prompts) => set({ customPrompts: prompts }),
  
  addCustomPrompt: (name, prompt) => 
    set((state) => ({
      customPrompts: [
        ...state.customPrompts,
        {
          id: Date.now().toString(),
          name,
          prompt,
          createdAt: Date.now(),
        },
      ],
    })),
  
  removeCustomPrompt: (id) =>
    set((state) => ({
      customPrompts: state.customPrompts.filter((p) => p.id !== id),
    })),
  
  // Usage Statistics
  usageCount: 0,
  incrementUsage: () => set((state) => ({ usageCount: state.usageCount + 1 })),
  resetUsage: () => set({ usageCount: 0 }),
  
  // UI State
  showOnboarding: true,
  setShowOnboarding: (show) => set({ showOnboarding: show }),
}));
