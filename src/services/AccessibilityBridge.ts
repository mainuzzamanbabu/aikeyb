import { NativeModules, NativeEventEmitter, EmitterSubscription, Platform } from 'react-native';

interface AccessibilityBridgeNative {
  checkServiceEnabled(): Promise<boolean>;
  modifyText(viewId: string, text: string): Promise<void>;
  openAccessibilitySettings(): void;
  requestOverlayPermission(): Promise<boolean>;
  checkOverlayPermission(): Promise<boolean>;
}

const { AccessibilityBridge: Bridge } = NativeModules as { AccessibilityBridge: AccessibilityBridgeNative };

if (!Bridge) {
  console.warn('AccessibilityBridge native module not found. Make sure it is properly linked.');
}

const eventEmitter = Bridge ? new NativeEventEmitter(NativeModules.AccessibilityBridge) : null;

export interface TextChangedEvent {
  viewId: string;
  text: string;
  packageName: string;
  timestamp: number;
}

export interface TextSelectionEvent {
  viewId: string;
  selectedText: string;
  packageName: string;
}

class AccessibilityBridgeService {
  private listeners: EmitterSubscription[] = [];
  
  /**
   * Check if accessibility service is enabled
   */
  async checkServiceEnabled(): Promise<boolean> {
    if (!Bridge) {
      console.warn('AccessibilityBridge not available');
      return false;
    }
    
    try {
      return await Bridge.checkServiceEnabled();
    } catch (error) {
      console.error('Failed to check service status:', error);
      return false;
    }
  }
  
  /**
   * Modify text in the currently focused text field
   */
  async modifyText(viewId: string, text: string): Promise<boolean> {
    if (!Bridge) {
      console.warn('AccessibilityBridge not available');
      return false;
    }
    
    try {
      await Bridge.modifyText(viewId, text);
      return true;
    } catch (error) {
      console.error('Failed to modify text:', error);
      return false;
    }
  }
  
  /**
   * Open Android accessibility settings
   */
  openAccessibilitySettings(): void {
    if (!Bridge) {
      console.warn('AccessibilityBridge not available');
      return;
    }
    
    try {
      Bridge.openAccessibilitySettings();
    } catch (error) {
      console.error('Failed to open accessibility settings:', error);
    }
  }
  
  /**
   * Check if overlay permission is granted
   */
  async checkOverlayPermission(): Promise<boolean> {
    if (!Bridge) return false;
    
    try {
      return await Bridge.checkOverlayPermission();
    } catch (error) {
      console.error('Failed to check overlay permission:', error);
      return false;
    }
  }
  
  /**
   * Request overlay permission
   */
  async requestOverlayPermission(): Promise<boolean> {
    if (!Bridge) return false;
    
    try {
      return await Bridge.requestOverlayPermission();
    } catch (error) {
      console.error('Failed to request overlay permission:', error);
      return false;
    }
  }
  
  /**
   * Listen for text changes across all apps
   */
  onTextChanged(callback: (event: TextChangedEvent) => void): () => void {
    if (!eventEmitter) {
      console.warn('Event emitter not available');
      return () => {};
    }
    
    const subscription = eventEmitter.addListener('onTextChanged', (data: any) => {
      callback({
        viewId: data.viewId || 'unknown',
        text: data.text || '',
        packageName: data.packageName || 'unknown',
        timestamp: data.timestamp || Date.now(),
      });
    });
    
    this.listeners.push(subscription);
    
    return () => {
      subscription.remove();
      this.listeners = this.listeners.filter(l => l !== subscription);
    };
  }
  
  /**
   * Listen for text selection events
   */
  onTextSelected(callback: (event: TextSelectionEvent) => void): () => void {
    if (!eventEmitter) {
      console.warn('Event emitter not available');
      return () => {};
    }
    
    const subscription = eventEmitter.addListener('onTextSelected', (data: any) => {
      callback({
        viewId: data.viewId || 'unknown',
        selectedText: data.selectedText || '',
        packageName: data.packageName || 'unknown',
      });
    });
    
    this.listeners.push(subscription);
    
    return () => {
      subscription.remove();
      this.listeners = this.listeners.filter(l => l !== subscription);
    };
  }
  
  /**
   * Remove all event listeners
   */
  removeAllListeners(): void {
    this.listeners.forEach(listener => listener.remove());
    this.listeners = [];
  }
  
  /**
   * Check if the native module is available
   */
  isAvailable(): boolean {
    return Bridge !== undefined && Bridge !== null;
  }
}

export const AccessibilityBridge = new AccessibilityBridgeService();
