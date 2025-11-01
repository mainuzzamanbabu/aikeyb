#!/bin/bash

# Create KeyboardAccessibilityService
cat > android/app/src/main/java/com/aikeyboardoverlay/accessibility/KeyboardAccessibilityService.java << 'EOF'
package com.aikeyboardoverlay.accessibility;

import android.accessibilityservice.AccessibilityService;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;

import com.aikeyboardoverlay.modules.AccessibilityBridgeModule;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class KeyboardAccessibilityService extends AccessibilityService {
    
    private static final String TAG = "KeyboardA11yService";
    private static KeyboardAccessibilityService instance;
    private ExecutorService executorService;
    private Handler mainHandler;
    private String lastProcessedText = "";
    private long lastEventTime = 0;
    
    @Override
    protected void onServiceConnected() {
        super.onServiceConnected();
        instance = this;
        executorService = Executors.newSingleThreadExecutor();
        mainHandler = new Handler(Looper.getMainLooper());
        
        Log.d(TAG, "Accessibility Service Connected");
    }
    
    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        if (event.getEventType() == AccessibilityEvent.TYPE_VIEW_TEXT_CHANGED) {
            // Debounce events
            long currentTime = System.currentTimeMillis();
            if (currentTime - lastEventTime < 500) {
                return;
            }
            lastEventTime = currentTime;
            
            executorService.execute(() -> handleTextChanged(event));
        }
    }
    
    private void handleTextChanged(AccessibilityEvent event) {
        AccessibilityNodeInfo source = event.getSource();
        if (source == null) return;
        
        try {
            if (!source.isEditable()) {
                return;
            }
            
            CharSequence text = source.getText();
            String packageName = event.getPackageName() != null ? 
                event.getPackageName().toString() : "unknown";
            String viewId = source.getViewIdResourceName();
            
            if (text != null && text.length() > 0) {
                String textStr = text.toString();
                
                // Avoid processing the same text repeatedly
                if (textStr.equals(lastProcessedText)) {
                    return;
                }
                lastProcessedText = textStr;
                
                // Send to React Native for processing
                AccessibilityBridgeModule.sendTextChangedEvent(
                    viewId != null ? viewId : "unknown",
                    textStr,
                    packageName
                );
            }
        } catch (Exception e) {
            Log.e(TAG, "Error handling text change: " + e.getMessage());
        } finally {
            source.recycle();
        }
    }
    
    @Override
    public void onInterrupt() {
        Log.d(TAG, "Service Interrupted");
    }
    
    @Override
    public void onDestroy() {
        super.onDestroy();
        if (executorService != null) {
            executorService.shutdown();
        }
        instance = null;
        Log.d(TAG, "Service Destroyed");
    }
    
    public static void modifyText(String viewId, String newText) {
        if (instance == null) {
            Log.e(TAG, "Service not running");
            return;
        }
        
        instance.mainHandler.post(() -> {
            try {
                AccessibilityNodeInfo rootNode = instance.getRootInActiveWindow();
                if (rootNode == null) {
                    Log.e(TAG, "Root node is null");
                    return;
                }
                
                AccessibilityNodeInfo targetNode = findEditableNode(rootNode);
                if (targetNode != null && targetNode.isEditable()) {
                    Bundle arguments = new Bundle();
                    arguments.putCharSequence(
                        AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE,
                        newText
                    );
                    boolean success = targetNode.performAction(
                        AccessibilityNodeInfo.ACTION_SET_TEXT,
                        arguments
                    );
                    Log.d(TAG, "Text modification: " + (success ? "success" : "failed"));
                    targetNode.recycle();
                }
                rootNode.recycle();
            } catch (Exception e) {
                Log.e(TAG, "Error modifying text: " + e.getMessage());
            }
        });
    }
    
    private static AccessibilityNodeInfo findEditableNode(AccessibilityNodeInfo root) {
        if (root == null) return null;
        
        if (root.isEditable() && root.isFocused()) {
            return root;
        }
        
        for (int i = 0; i < root.getChildCount(); i++) {
            AccessibilityNodeInfo child = root.getChild(i);
            if (child != null) {
                AccessibilityNodeInfo result = findEditableNode(child);
                if (result != null) {
                    return result;
                }
                child.recycle();
            }
        }
        
        return null;
    }
    
    public static boolean isServiceRunning() {
        return instance != null;
    }
}
EOF

# Create AccessibilityBridgeModule
cat > android/app/src/main/java/com/aikeyboardoverlay/modules/AccessibilityBridgeModule.java << 'EOF'
package com.aikeyboardoverlay.modules;

import android.content.Context;
import android.content.Intent;
import android.provider.Settings;
import android.text.TextUtils;
import android.view.accessibility.AccessibilityManager;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Promise;
import com.facebook.react.modules.core.DeviceEventManagerModule;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.Arguments;

import com.aikeyboardoverlay.accessibility.KeyboardAccessibilityService;

public class AccessibilityBridgeModule extends ReactContextBaseJavaModule {
    private static ReactApplicationContext reactContext;
    private static final String MODULE_NAME = "AccessibilityBridge";
    
    public AccessibilityBridgeModule(ReactApplicationContext context) {
        super(context);
        reactContext = context;
    }
    
    @Override
    public String getName() {
        return MODULE_NAME;
    }
    
    public static void sendTextChangedEvent(String viewId, String text, String packageName) {
        if (reactContext == null) return;
        
        try {
            WritableMap params = Arguments.createMap();
            params.putString("viewId", viewId);
            params.putString("text", text);
            params.putString("packageName", packageName);
            params.putDouble("timestamp", System.currentTimeMillis());
            
            reactContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                .emit("onTextChanged", params);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
    
    @ReactMethod
    public void checkServiceEnabled(Promise promise) {
        try {
            boolean enabled = isAccessibilityServiceEnabled(reactContext);
            promise.resolve(enabled);
        } catch (Exception e) {
            promise.reject("ERROR", e.getMessage());
        }
    }
    
    @ReactMethod
    public void modifyText(String viewId, String text, Promise promise) {
        try {
            KeyboardAccessibilityService.modifyText(viewId, text);
            promise.resolve(null);
        } catch (Exception e) {
            promise.reject("ERROR", e.getMessage());
        }
    }
    
    @ReactMethod
    public void openAccessibilitySettings() {
        Intent intent = new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        reactContext.startActivity(intent);
    }
    
    @ReactMethod
    public void checkOverlayPermission(Promise promise) {
        // For future overlay feature
        promise.resolve(false);
    }
    
    @ReactMethod
    public void requestOverlayPermission(Promise promise) {
        // For future overlay feature
        promise.resolve(false);
    }
    
    private boolean isAccessibilityServiceEnabled(Context context) {
        AccessibilityManager am = (AccessibilityManager) context.getSystemService(Context.ACCESSIBILITY_SERVICE);
        if (am == null) return false;
        
        String service = context.getPackageName() + "/.accessibility.KeyboardAccessibilityService";
        String enabledServices = Settings.Secure.getString(
            context.getContentResolver(),
            Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
        );
        
        return enabledServices != null && enabledServices.contains(service);
    }
}
EOF

# Create AccessibilityBridgePackage
cat > android/app/src/main/java/com/aikeyboardoverlay/modules/AccessibilityBridgePackage.java << 'EOF'
package com.aikeyboardoverlay.modules;

import com.facebook.react.ReactPackage;
import com.facebook.react.bridge.NativeModule;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.uimanager.ViewManager;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class AccessibilityBridgePackage implements ReactPackage {
    @Override
    public List<NativeModule> createNativeModules(ReactApplicationContext reactContext) {
        List<NativeModule> modules = new ArrayList<>();
        modules.add(new AccessibilityBridgeModule(reactContext));
        return modules;
    }

    @Override
    public List<ViewManager> createViewManagers(ReactApplicationContext reactContext) {
        return Collections.emptyList();
    }
}
EOF

echo "Android Java files created successfully!"
