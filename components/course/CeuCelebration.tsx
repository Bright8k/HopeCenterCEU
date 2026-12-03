import { useEffect } from 'react';
import { AccessibilityInfo, Modal, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { usePreferences } from '@/context/PreferencesContext';
import { useAuth } from '@/context/AuthContext';
import { HcbcLogo } from '@/components/ui/HcbcLogo';
import { Confetti } from '@/components/ui/Confetti';
import { Button } from '@/components/ui/Button';
import { Radius, Shadow, Spacing, Typography, withAlpha } from '@/constants/theme';
import type { Celebration } from '@/lib/ceuCelebration';

interface CeuCelebrationProps {
  celebration: Celebration | null;
  onClose: () => void;
}

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

function getCopy(c: Celebration, role: string | null) {
  if (c.kind === 'requirement') {
    return {
      title: 'Requirement complete!',
      body: `You've earned all ${fmt(c.required)} CEUs required for your ${role ? `${role} ` : ''}renewal. Your logo is full of color — amazing work!`,
    };
  }
  if (c.ceuValue === 0) {
    return { title: 'Congratulations!', body: 'You passed again — the CEUs for this course are already on your record.' };
  }
  const earned = `+${fmt(c.ceuValue)} CEU${c.ceuValue === 1 ? '' : 's'} earned`;
  return {
    title: 'Congratulations!',
    body: c.required > 0
      ? `${earned}. You're at ${fmt(c.earnedAfter)} of ${fmt(c.required)} — keep filling in that color!`
      : `${earned}. Keep up the great work!`,
  };
}

export function CeuCelebration({ celebration, onClose }: CeuCelebrationProps) {
  const { colors, textScale, preferences, resolvedTheme } = usePreferences();
  const { role } = useAuth();
  const styles = createStyles(colors, textScale, resolvedTheme === 'dark');
  const copy = celebration ? getCopy(celebration, role) : null;

  useEffect(() => {
    if (copy) AccessibilityInfo.announceForAccessibility(`${copy.title} ${copy.body}`);
  }, [copy?.title, copy?.body]);

  if (!celebration || !copy) return null;
  const big = celebration.kind === 'requirement';

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.backdrop}>
        {!preferences.reducedMotion && <Confetti count={big ? 64 : 36} />}
        <Animated.View
          entering={preferences.reducedMotion ? undefined : ZoomIn.springify().damping(14)}
          style={styles.card}
          accessibilityViewIsModal
        >
          <HcbcLogo
            size={big ? 136 : 112}
            from={celebration.fromFraction}
            progress={celebration.toFraction}
            accessibilityLabel={
              celebration.required > 0
                ? `Hope Center logo, ${Math.round(celebration.toFraction * 100)} percent filled with color`
                : 'Hope Center logo'
            }
          />
          <Text style={styles.title} accessibilityRole="header">{copy.title}</Text>
          <Text style={styles.body}>{copy.body}</Text>
          <Button
            title={big ? 'Celebrate & continue' : 'Continue'}
            onPress={onClose}
            size="lg"
            style={styles.button}
            accessibilityHint="Closes the celebration and shows your quiz results"
          />
        </Animated.View>
      </View>
    </Modal>
  );
}

const createStyles = (colors: ReturnType<typeof usePreferences>['colors'], textScale: number, dark: boolean) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: withAlpha(colors.black, '8C'),
      alignItems: 'center',
      justifyContent: 'center',
      padding: Spacing.lg,
    },
    card: {
      width: '100%',
      maxWidth: 380,
      alignItems: 'center',
      gap: Spacing.md,
      padding: Spacing.lg,
      paddingTop: Spacing.xl,
      borderRadius: Radius.lg,
      backgroundColor: colors.card,
      shadowColor: colors.shadow,
      ...Shadow.lg,
    },
    title: {
      fontFamily: Typography.heading,
      fontSize: 30 * textScale,
      lineHeight: 36 * textScale,
      color: dark ? colors.primaryLight : colors.primary,
      textAlign: 'center',
    },
    body: {
      fontFamily: Typography.body,
      fontSize: 15 * textScale,
      lineHeight: 22 * textScale,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    button: { alignSelf: 'stretch', marginTop: Spacing.sm },
  });
