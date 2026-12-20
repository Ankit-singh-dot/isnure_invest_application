import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, Keyframe } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

const FADE_DURATION = 380;

export function AnimatedSplashOverlay() {
  const [animate, setAnimate] = useState(false);
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  const fadeOut = new Keyframe({
    0: { opacity: 1, transform: [{ scale: 1 }] },
    100: { opacity: 0, transform: [{ scale: 0.98 }], easing: Easing.out(Easing.cubic) },
  });

  const mark = (
    <Image
      source={require('@/assets/images/brand-logo-transparent.png')}
      style={styles.fullLogo}
      contentFit="contain"
    />
  );

  return animate ? (
    <Animated.View
      entering={fadeOut.delay(260).duration(FADE_DURATION).withCallback((finished) => {
        'worklet';
        if (finished) {
          scheduleOnRN(setVisible, false);
        }
      })}
      style={styles.splashOverlay}>
      {mark}
    </Animated.View>
  ) : (
    <View
      onLayout={() => {
        SplashScreen.hideAsync().finally(() => {
          setAnimate(true);
        });
      }}
      style={styles.splashOverlay}>
      {mark}
    </View>
  );
}

const styles = StyleSheet.create({
  fullLogo: {
    width: 240,
    height: 132,
  },
  splashOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
});

export function BrandLogoMark({ size = 40 }: { size?: number }) {
  return (
    <Image
      source={require('@/assets/images/brand-mark.png')}
      style={{ width: size, height: size }}
      contentFit="contain"
    />
  );
}
