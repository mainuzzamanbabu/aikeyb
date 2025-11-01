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
