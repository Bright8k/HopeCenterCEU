import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { usePreferences } from '@/context/PreferencesContext';
import { HCBC_TILES } from '@/constants/brand';
import { Typography } from '@/constants/theme';

interface HcbcLogoProps {
  size?: number;
  /** Fill level 0..1 (color rises from the bottom). `null` holds while data loads. */
  progress?: number | null;
  /** Start the fill here and animate up to `progress` (used for celebrations). */
  from?: number;
  /** Drain the color on the first mount of this app launch, then fill to `progress`. */
  intro?: boolean;
  /** Omit to treat the logo as decorative. */
  accessibilityLabel?: string;
}

const DRAIN_MS = 500;
const FILL_MS = 500;
// Tiles span 4%–96% of the box, so the fill maps onto that band and 0 / 1 read as empty / full.
const PAD = 0.04;

let introPlayedThisLaunch = false;

export function HcbcLogo({ size = 48, progress = 1, from, intro = false, accessibilityLabel }: HcbcLogoProps) {
  const { colors, preferences } = usePreferences();
  const animate = !preferences.reducedMotion;
  const playIntro = useRef(intro && animate && !introPlayedThisLaunch).current;
  const [ready, setReady] = useState(!playIntro);
  const level = useSharedValue(playIntro ? 1 : (from ?? progress ?? 0));

  useEffect(() => {
    if (!playIntro) return;
    introPlayedThisLaunch = true;
    level.value = withDelay(200, withTiming(0, { duration: DRAIN_MS, easing: Easing.inOut(Easing.quad) }));
    const t = setTimeout(() => setReady(true), 200 + DRAIN_MS + 150);
    return () => clearTimeout(t);
  // level is a stable shared value
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playIntro]);

  useEffect(() => {
    if (!ready || progress === null) return;
    level.value = animate
      ? withDelay(from !== undefined ? 450 : 0, withTiming(progress, { duration: FILL_MS, easing: Easing.out(Easing.cubic) }))
      : progress;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, progress, animate]);

  const clipStyle = useAnimatedStyle(() => {
    const v = level.value;
    const h = v <= 0 ? 0 : v >= 1 ? 1 : PAD + v * (1 - 2 * PAD);
    return { height: h * size };
  });

  const styles = createStyles(size, colors.white);
  const a11y = accessibilityLabel
    ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel }
    : { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const };

  return (
    <View style={styles.box} {...a11y}>
      <Mark size={size} tileColor={colors.textMuted} styles={styles} />
      <Animated.View style={[styles.clip, clipStyle]}>
        <View style={styles.colorLayer}>
          <Mark size={size} styles={styles} />
        </View>
      </Animated.View>
    </View>
  );
}

function Mark({ size, tileColor, styles }: { size: number; tileColor?: string; styles: ReturnType<typeof createStyles> }) {
  const tile = size * 0.44;
  const step = size * 0.48;
  return (
    <View style={StyleSheet.absoluteFill}>
      {HCBC_TILES.map((t, i) => (
        <View
          key={i}
          style={[
            styles.tile,
            {
              left: size * PAD + (i % 2) * step,
              // Top-left tile sits a touch higher for a hand-stacked look
              top: size * PAD + Math.floor(i / 2) * step - (i === 0 ? size * 0.015 : 0),
              width: tile,
              height: tile,
              backgroundColor: tileColor ?? t.color,
              transform: [{ rotate: `${t.tilt}deg` }],
            },
          ]}
        >
          <Text style={styles.letter} allowFontScaling={false}>{t.letter}</Text>
        </View>
      ))}
    </View>
  );
}

// Letter size tracks the logo size, not the text-scale preference: it's artwork, not reading text.
const createStyles = (size: number, letterColor: string) =>
  StyleSheet.create({
    box: { width: size, height: size },
    clip: { position: 'absolute', left: 0, right: 0, bottom: 0, overflow: 'hidden' },
    colorLayer: { position: 'absolute', left: 0, bottom: 0, width: size, height: size },
    tile: { position: 'absolute', borderRadius: size * 0.08, alignItems: 'center', justifyContent: 'center' },
    letter: {
      fontFamily: Typography.bodyExtraBold,
      fontSize: size * 0.3,
      lineHeight: size * 0.36,
      color: letterColor,
      includeFontPadding: false,
    },
  });
