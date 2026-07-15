import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, Animated } from 'react-native';

export default function Shimmer({ width, height, radius, style, backgroundColor }) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 900, useNativeDriver: false }),
        Animated.timing(opacity, { toValue: 0.3, duration: 900, useNativeDriver: false }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  return (
    <Animated.View
      style={[
        {
          width: width || '100%',
          height: height || 14,
          borderRadius: radius || (height ? height / 2 : 7),
          backgroundColor: backgroundColor || '#E2E8F0',
          opacity,
        },
        style,
      ]}
    />
  );
}

export function ShimmerCard({ colors }) {
  const bg = colors?.skeleton || '#E2E8F0';
  return (
    <View style={[skeletonStyles.card, { backgroundColor: colors?.surface || '#fff', borderRadius: 16, borderColor: colors?.cardBorder || '#eee' }]}>
      <View style={skeletonStyles.row}>
        <Shimmer width={44} height={44} radius={22} backgroundColor={bg} />
        <View style={{ flex: 1, gap: 8 }}>
          <Shimmer width="60%" height={12} backgroundColor={bg} />
          <Shimmer width="40%" height={10} backgroundColor={bg} />
        </View>
      </View>
      <View style={{ marginTop: 16, gap: 10 }}>
        <Shimmer width="100%" height={10} backgroundColor={bg} />
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Shimmer width="40%" height={28} radius={14} backgroundColor={bg} />
          <Shimmer width={60} height={28} radius={14} backgroundColor={bg} />
        </View>
      </View>
    </View>
  );
}

const skeletonStyles = StyleSheet.create({
  card: { padding: 16, marginBottom: 12, borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
