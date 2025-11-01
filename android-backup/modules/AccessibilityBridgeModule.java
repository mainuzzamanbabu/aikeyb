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
