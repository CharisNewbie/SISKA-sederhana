import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export default function NetworkStatusBar() {
  const { colors, borderRadius: br } = useTheme();
  const [isOnline, setIsOnline] = useState(true);
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    Animated.spring(anim, {
      toValue: isOnline ? 0 : 1,
      damping: 16,
      stiffness: 150,
      useNativeDriver: false,
    }).start();
  }, [isOnline]);

  return (
    <Animated.View
      style={[
        styles.bar,
        {
          backgroundColor: colors.status.errorBg,
          transform: [{
            translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [-40, 0] }),
          }],
        },
      ]}
    >
      <Text style={[styles.icon, { color: colors.status.error }]}>{'!'}</Text>
      <Text style={[styles.text, { color: colors.status.errorText }]}>
        Tidak ada koneksi internet
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9998,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    gap: 8,
  },
  icon: {
    fontSize: 14,
    fontWeight: '800',
    width: 20,
    height: 20,
    borderRadius: 10,
    textAlign: 'center',
    lineHeight: 20,
    backgroundColor: 'rgba(239,68,68,0.15)',
    overflow: 'hidden',
  },
  text: {
    fontSize: 13,
    fontWeight: '600',
  },
});
