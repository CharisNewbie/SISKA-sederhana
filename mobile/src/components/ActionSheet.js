import React, { useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Modal, Dimensions } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function ActionSheet({ visible, onClose, title, options }) {
  const { colors, borderRadius: br, spacing: sp, typography: typo, shadows: sh } = useTheme();
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, damping: 20, stiffness: 150, useNativeDriver: false }),
        Animated.timing(overlayOpacity, { toValue: 1, duration: 250, useNativeDriver: false }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: SCREEN_HEIGHT, duration: 200, useNativeDriver: false }),
        Animated.timing(overlayOpacity, { toValue: 0, duration: 200, useNativeDriver: false }),
      ]).start();
    }
  }, [visible]);

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Animated.View style={[styles.overlayBg, { opacity: overlayOpacity }]}>
          <TouchableOpacity style={{ flex: 1 }} onPress={onClose} />
        </Animated.View>
        <Animated.View style={[styles.sheet, { backgroundColor: colors.background, transform: [{ translateY: slideAnim }] }]}>
          {title && (
            <View style={[styles.titleRow, { borderBottomColor: colors.divider }]}>
              <Text style={[styles.title, { color: colors.text.primary }]}>{title}</Text>
              <TouchableOpacity onPress={onClose} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
                <View style={[styles.closeBtn, { backgroundColor: colors.divider }]}>
                  <Text style={[styles.closeText, { color: colors.text.muted }]}>×</Text>
                </View>
              </TouchableOpacity>
            </View>
          )}
          <View style={styles.options}>
            {options.map((opt, i) => (
              <TouchableOpacity
                key={i}
                style={[
                  styles.option,
                  i < options.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.divider },
                ]}
                onPress={() => {
                  opt.onPress && opt.onPress();
                  onClose();
                }}
                activeOpacity={0.6}
              >
                <View style={[styles.optionIcon, opt.destructive && { backgroundColor: colors.status.errorBg }]}>
                  <Text style={[styles.optionEmoji, opt.destructive && { color: colors.status.error }]}>
                    {opt.icon || '•'}
                  </Text>
                </View>
                <Text style={[
                  styles.optionLabel,
                  { color: opt.destructive ? colors.status.error : colors.text.primary },
                  opt.bold && { fontWeight: '700' },
                ]}>
                  {opt.label}
                </Text>
                {opt.subtitle && (
                  <Text style={[styles.optionSub, { color: colors.text.muted }]}>{opt.subtitle}</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity
            style={[styles.cancelBtn, { backgroundColor: colors.surface, ...sh.sm }]}
            onPress={onClose}
            activeOpacity={0.7}
          >
            <Text style={[styles.cancelText, { color: colors.text.secondary }]}>Batal</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  overlayBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
  },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 8,
    paddingBottom: 34,
    paddingHorizontal: 16,
    maxHeight: SCREEN_HEIGHT * 0.7,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    marginBottom: 4,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: -1,
  },
  options: {
    gap: 0,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 4,
    gap: 14,
  },
  optionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(99,102,241,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionEmoji: {
    fontSize: 16,
    color: '#6366F1',
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  optionSub: {
    fontSize: 12,
    fontWeight: '400',
  },
  cancelBtn: {
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
