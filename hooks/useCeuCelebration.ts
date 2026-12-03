import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { usePreferences } from '@/context/PreferencesContext';
import { useCEUProgress } from '@/hooks/useCEUProgress';
import { ROLE_CEU_REQUIREMENTS } from '@/constants/roles';
import { buildCelebration, type Celebration } from '@/lib/ceuCelebration';
import { successHaptic } from '@/lib/haptics';
import type { QuizResult } from '@/hooks/useQuiz';

/**
 * Decides what to celebrate when a quiz is passed. Call `captureBaseline` right before
 * submitting so the "before" total isn't already bumped by the realtime completion update.
 */
export function useCeuCelebration(result: QuizResult | null, ceuValue: number) {
  const { role } = useAuth();
  const { progress } = useCEUProgress();
  const { preferences } = usePreferences();
  const baseline = useRef<number | null>(null);
  const [celebration, setCelebration] = useState<Celebration | null>(null);

  const captureBaseline = useCallback(() => {
    baseline.current = progress?.earned ?? null;
  }, [progress]);

  useEffect(() => {
    if (!result?.passed) {
      setCelebration(null);
      return;
    }
    setCelebration(
      buildCelebration({
        earnedBefore: baseline.current,
        ceuValue,
        required: role ? ROLE_CEU_REQUIREMENTS[role].total : 0,
        creditEarned: result.creditEarned,
      }),
    );
    successHaptic(preferences.haptics);
  // Only a new result should trigger a celebration
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  const dismiss = useCallback(() => setCelebration(null), []);

  return { celebration, captureBaseline, dismiss };
}
