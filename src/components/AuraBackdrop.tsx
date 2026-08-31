import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Platform, StyleSheet, View } from 'react-native';

type AuraBackdropProps = {
  primary: string;
  secondary: string;
  animated?: boolean;
  compact?: boolean;
};

export function AuraBackdrop({ primary, secondary, animated = true, compact = false }: AuraBackdropProps) {
  const [pulse] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let loop: Animated.CompositeAnimation | undefined;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (!animated || value) return;
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1, duration: 4200, useNativeDriver: Platform.OS !== 'web' }),
          Animated.timing(pulse, { toValue: 0, duration: 4200, useNativeDriver: Platform.OS !== 'web' }),
        ]),
      );
      loop.start();
    });
    return () => loop?.stop();
  }, [animated, pulse]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.08] });
  const opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.24, 0.34] });

  return (
    <View style={[styles.wrap, styles.noPointerEvents, compact && styles.compact]}>
      <Animated.View style={[styles.large, { backgroundColor: primary, opacity, transform: [{ scale }] }]} />
      <Animated.View
        style={[
          styles.small,
          { backgroundColor: secondary, opacity: 0.2, transform: [{ scale: animated ? scale : 1 }] },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  noPointerEvents: { pointerEvents: 'none' },
  compact: { transform: [{ scale: 0.72 }] },
  large: { width: '88%', aspectRatio: 1, borderRadius: 999, position: 'absolute' },
  small: { width: '58%', aspectRatio: 1, borderRadius: 999, position: 'absolute', left: '8%', top: '24%' },
});
