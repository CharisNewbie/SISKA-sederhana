import { useRef, useEffect } from 'react';
import { Animated } from 'react-native';

export function useSpringAnimation(toValue = 1, config = {}) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue,
      damping: 15,
      stiffness: 150,
      useNativeDriver: false,
      ...config,
    }).start();
  }, [toValue]);

  return anim;
}

export function useFadeIn(delay = 0) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 400,
      delay,
      useNativeDriver: false,
    }).start();
  }, [delay]);

  return anim;
}

export function useSlideIn(delay = 0) {
  const anim = useRef(new Animated.Value(20)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(anim, { toValue: 0, duration: 350, delay, useNativeDriver: false }),
      Animated.timing(opacity, { toValue: 1, duration: 350, delay, useNativeDriver: false }),
    ]).start();
  }, [delay]);

  return { translateY: anim, opacity };
}
