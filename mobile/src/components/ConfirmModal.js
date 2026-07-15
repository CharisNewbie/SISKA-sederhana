import React, { useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Modal, Dimensions } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const ConfirmModal = ({ visible, title, message, confirmText, cancelText, onConfirm, onCancel, destructive }) => {
  const { colors: c, borderRadius: br, shadows: sh } = useTheme();
  const scale = useRef(new Animated.Value(0.5)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, damping: 12, stiffness: 200, useNativeDriver: false }),
        Animated.timing(overlayOpacity, { toValue: 1, duration: 200, useNativeDriver: false }),
      ]).start();
    } else {
      scale.setValue(0.5);
      overlayOpacity.setValue(0);
    }
  }, [visible]);

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <Animated.View style={[styles.overlayBg, { opacity: overlayOpacity, backgroundColor: c.overlay }]} />
        <Animated.View style={[styles.modal, { backgroundColor: c.surface, borderRadius: br.xl, ...sh.xl, transform: [{ scale }] }]}>
          <View style={[styles.iconCircle, { backgroundColor: destructive ? c.status.errorBg : c.status.infoBg }]}>
            <Text style={[styles.iconText, { color: destructive ? c.status.error : c.status.info }]}>
              {destructive ? '!' : '?'}
            </Text>
          </View>
          <Text style={[styles.title, { color: c.text.primary }]}>{title}</Text>
          <Text style={[styles.message, { color: c.text.secondary }]}>{message}</Text>
          <View style={styles.buttons}>
            <TouchableOpacity style={[styles.cancelBtn, { borderColor: c.divider, borderRadius: br.md }]} onPress={onCancel} activeOpacity={0.7}>
              <Text style={[styles.cancelText, { color: c.text.secondary }]}>{cancelText || 'Batal'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.confirmBtn, { backgroundColor: destructive ? c.status.error : c.primary, borderRadius: br.md, ...sh.md }]}
              onPress={onConfirm}
              activeOpacity={0.85}
            >
              <Text style={styles.confirmText}>{confirmText || 'Konfirmasi'}</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  overlayBg: { ...StyleSheet.absoluteFillObject },
  modal: { padding: 28, width: Math.min(SCREEN_WIDTH - 48, 340), alignItems: 'center' },
  iconCircle: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginBottom: 18 },
  iconText: { fontSize: 30, fontWeight: '800' },
  title: { fontSize: 20, fontWeight: '700', textAlign: 'center', marginBottom: 8 },
  message: { fontSize: 15, fontWeight: '400', textAlign: 'center', marginBottom: 24, lineHeight: 22, paddingHorizontal: 4 },
  buttons: { flexDirection: 'row', gap: 12, width: '100%' },
  cancelBtn: { flex: 1, height: 48, borderWidth: 1.5, justifyContent: 'center', alignItems: 'center' },
  cancelText: { fontSize: 15, fontWeight: '600' },
  confirmBtn: { flex: 1, height: 48, justifyContent: 'center', alignItems: 'center' },
  confirmText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});

export default ConfirmModal;
