import React, { createContext, useContext, useEffect, useRef } from 'react';
import { Animated, View, DimensionValue, StyleProp, ViewStyle } from 'react-native';
import { colors } from './theme';

const ShimmerContext = createContext<Animated.Value | null>(null);

/** Pulsing opacity value shared by all skeleton boxes inside a <SkeletonGroup>. */
export function useShimmer() {
  const anim = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 750, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0.4, duration: 750, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [anim]);
  return anim;
}

/** Wrap skeleton boxes so they pulse in sync from one animation. */
export function SkeletonGroup({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const anim = useShimmer();
  return (
    <ShimmerContext.Provider value={anim}>
      <View style={style} accessibilityLabel="Loading" accessibilityRole="progressbar">
        {children}
      </View>
    </ShimmerContext.Provider>
  );
}

export function SkeletonBox({
  w,
  h,
  r = 8,
  style,
}: {
  w: DimensionValue;
  h: number;
  r?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const ctx = useContext(ShimmerContext);
  return (
    <Animated.View
      style={[{ width: w, height: h, borderRadius: r, backgroundColor: colors.gray[200], opacity: ctx ?? 0.6 }, style]}
    />
  );
}


