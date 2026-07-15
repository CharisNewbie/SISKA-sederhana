import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, Animated } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const InputField = ({ label, value, onChange, error, placeholder, icon, keyboardType, maxLength, autoCapitalize }) => {
  const { colors: c, borderRadius: br } = useTheme();
  const [focused, setFocused] = useState(false);
  const focusAnim = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(focusAnim, {
      toValue: focused || value ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [focused, value]);

  const labelTop = focusAnim.interpolate({ inputRange: [0, 1], outputRange: [16, -10] });
  const labelSize = focusAnim.interpolate({ inputRange: [0, 1], outputRange: [15, 11] });
  const labelColor = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [c.input.label, focused ? c.primary : c.input.label],
  });

  return (
    <View style={styles.group}>
      <View style={[
        styles.wrapper,
        { borderColor: error ? c.status.error : focused ? c.primary : c.input.border, backgroundColor: error ? c.status.errorBg : focused ? c.surface : c.input.bg, borderRadius: br.md },
        focused && styles.wrapperFocused,
      ]}>
        <Animated.Text style={[styles.floatingLabel, { top: labelTop, fontSize: labelSize, color: labelColor }]}>
          {label}
        </Animated.Text>
        <View style={styles.inputRow}>
          {icon && <Text style={styles.icon}>{icon}</Text>}
          <TextInput
            style={[styles.input, { color: c.text.primary }, icon && { paddingLeft: 36 }]}
            value={value}
            onChangeText={onChange}
            placeholder={focused ? placeholder : ''}
            placeholderTextColor={c.text.muted}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            keyboardType={keyboardType || 'default'}
            maxLength={maxLength}
            autoCapitalize={autoCapitalize || 'none'}
            autoCorrect={false}
          />
        </View>
      </View>
      {error && (
        <View style={styles.errorRow}>
          <View style={[styles.errorDot, { backgroundColor: c.status.errorBg }]}>
            <Text style={[styles.errorDotText, { color: c.status.error }]}>!</Text>
          </View>
          <Text style={[styles.errorText, { color: c.status.errorText }]}>{error}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  group: { marginBottom: 20 },
  wrapper: { position: 'relative', height: 56, borderWidth: 1.5, justifyContent: 'center', paddingHorizontal: 14 },
  wrapperFocused: { borderWidth: 2 },
  floatingLabel: { position: 'absolute', left: 16, backgroundColor: 'transparent', paddingHorizontal: 4, zIndex: 1, fontWeight: '600' },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  icon: { position: 'absolute', left: 0, fontSize: 16, zIndex: 1 },
  input: { flex: 1, fontSize: 15, height: 50, paddingTop: 14, paddingHorizontal: 0 },
  errorRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, paddingLeft: 4, gap: 6 },
  errorDot: { width: 16, height: 16, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  errorDotText: { fontSize: 10, fontWeight: '800', textAlign: 'center' },
  errorText: { fontSize: 12, fontWeight: '500' },
});

export default InputField;
