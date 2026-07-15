import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { Animated, Text, StyleSheet, View, Dimensions } from 'react-native';

const ToastContext = createContext();
export const useToast = () => useContext(ToastContext);

const TOAST_WIDTH = Math.min(Dimensions.get('window').width - 32, 400);

const icons = { success: '✓', error: '✕', warning: '!', info: 'i' };

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info', duration = 3000) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), duration);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <View style={styles.container} pointerEvents="none">
        {toasts.map((toast) => <ToastItem key={toast.id} toast={toast} />)}
      </View>
    </ToastContext.Provider>
  );
};

const configMap = {
  success: { border: '#10B981', bg: '#ECFDF5', text: '#065F46' },
  error: { border: '#EF4444', bg: '#FEF2F2', text: '#991B1B' },
  warning: { border: '#F59E0B', bg: '#FFFBEB', text: '#92400E' },
  info: { border: '#3B82F6', bg: '#EFF6FF', text: '#1E40AF' },
};

const ToastItem = ({ toast }) => {
  const translateY = useRef(new Animated.Value(-80)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.8)).current;
  const c = configMap[toast.type] || configMap.info;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(translateY, { toValue: 0, damping: 14, stiffness: 180, useNativeDriver: false }),
      Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: false }),
      Animated.spring(scale, { toValue: 1, damping: 14, stiffness: 200, useNativeDriver: false }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[styles.toast, { backgroundColor: c.bg, borderLeftColor: c.border, transform: [{ translateY }, { scale }], opacity }]}>
      <View style={[styles.iconBox, { backgroundColor: c.border }]}>
        <Text style={styles.iconText}>{icons[toast.type] || icons.info}</Text>
      </View>
      <Text style={[styles.message, { color: c.text }]}>{toast.message}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: { position: 'absolute', top: 54, left: 0, right: 0, alignItems: 'center', zIndex: 9999, gap: 8 },
  toast: { flexDirection: 'row', alignItems: 'center', width: TOAST_WIDTH, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 12, borderLeftWidth: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 6, gap: 12 },
  iconBox: { width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  iconText: { fontSize: 13, fontWeight: '800', color: '#FFFFFF' },
  message: { fontSize: 14, fontWeight: '500', flex: 1, lineHeight: 20 },
});
