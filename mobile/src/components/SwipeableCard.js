import React, { useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, PanResponder, Dimensions } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SWIPE_THRESHOLD = -80;
const DELETE_ZONE = -120;

export default function SwipeableCard({ children, onDelete, onPress, cardStyle }) {
  const { colors, borderRadius: br, shadows: sh } = useTheme();
  const translateX = useRef(new Animated.Value(0)).current;
  const deleteOpacity = useRef(new Animated.Value(0)).current;
  const isSwiped = useRef(false);
  const onDeleteRef = useRef(onDelete);
  const onPressRef = useRef(onPress);
  onDeleteRef.current = onDelete;
  onPressRef.current = onPress;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dx) > 10 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
      onPanResponderMove: (_, gesture) => {
        if (gesture.dx < 0) {
          translateX.setValue(Math.max(gesture.dx, -160));
          deleteOpacity.setValue(Math.min(Math.abs(gesture.dx) / 120, 1));
        }
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx < SWIPE_THRESHOLD) {
          if (gesture.dx < DELETE_ZONE && onDeleteRef.current) {
            Animated.timing(translateX, {
              toValue: -SCREEN_WIDTH,
              duration: 250,
              useNativeDriver: false,
            }).start(() => onDeleteRef.current());
            return;
          }
          isSwiped.current = true;
          Animated.spring(translateX, {
            toValue: -80,
            damping: 18,
            stiffness: 200,
            useNativeDriver: false,
          }).start();
          Animated.timing(deleteOpacity, { toValue: 1, duration: 200, useNativeDriver: false }).start();
        } else {
          isSwiped.current = false;
          Animated.spring(translateX, {
            toValue: 0, damping: 18, stiffness: 200, useNativeDriver: false,
          }).start();
          Animated.timing(deleteOpacity, { toValue: 0, duration: 200, useNativeDriver: false }).start();
        }
      },
    })
  ).current;

  const resetSwipe = useCallback(() => {
    isSwiped.current = false;
    Animated.spring(translateX, { toValue: 0, damping: 18, stiffness: 200, useNativeDriver: false }).start();
    Animated.timing(deleteOpacity, { toValue: 0, duration: 200, useNativeDriver: false }).start();
  }, []);

  return (
    <View style={[styles.container]}>
      <View style={[styles.deleteBackground, { backgroundColor: colors.status.errorBg, borderRadius: br.lg }]}>
        <Animated.View style={[styles.deleteContent, { opacity: deleteOpacity }]}>
          <Text style={[styles.deleteIcon, { color: colors.status.error }]}>×</Text>
          <Text style={[styles.deleteLabel, { color: colors.status.errorText }]}>Hapus</Text>
        </Animated.View>
      </View>
      <Animated.View
        style={[
          styles.cardWrapper,
          { transform: [{ translateX }], borderRadius: br.lg, ...sh.md, backgroundColor: colors.surface },
          cardStyle,
        ]}
        {...panResponder.panHandlers}
      >
        <TouchableOpacity
          activeOpacity={0.95}
          onPress={() => {
            if (isSwiped.current) { resetSwipe(); return; }
            onPressRef.current && onPressRef.current();
          }}
          style={styles.touchArea}
        >
          {children}
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
    position: 'relative',
  },
  deleteBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: 20,
  },
  deleteContent: {
    alignItems: 'center',
    gap: 2,
  },
  deleteIcon: {
    fontSize: 24,
    fontWeight: '700',
  },
  deleteLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  cardWrapper: {
    backgroundColor: '#fff',
  },
  touchArea: {
    width: '100%',
  },
});
