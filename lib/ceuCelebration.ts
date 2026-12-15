export type CelebrationKind = 'course' | 'requirement';

export interface Celebration {
  kind: CelebrationKind;
  ceuValue: number;
  earnedBefore: number;
  earnedAfter: number;
  required: number;
  fromFraction: number;
  toFraction: number;
}

/** How full the HCBC logo should be. Roles with no CEU requirement show full color. */
export function ceuFillFraction(earned: number, required: number): number {
  if (required <= 0) return 1;
  return Math.min(1, Math.max(0, earned / required));
}

/**
 * What to celebrate after a passed quiz. `creditEarned` is false on a retake of a course
 * already passed, which adds no CEUs. `earnedBefore` is null when progress wasn't loaded.
 */
export function buildCelebration(input: {
  earnedBefore: number | null;
  ceuValue: number;
  required: number;
  creditEarned: boolean;
}): Celebration {
  const { ceuValue, required, creditEarned } = input;
  const before = input.earnedBefore ?? 0;
  const after = creditEarned ? before + ceuValue : before;
  const crossedGoal =
    input.earnedBefore !== null && creditEarned && required > 0 && before < required && after >= required;

  return {
    kind: crossedGoal ? 'requirement' : 'course',
    ceuValue: creditEarned ? ceuValue : 0,
    earnedBefore: before,
    earnedAfter: after,
    required,
    fromFraction: ceuFillFraction(input.earnedBefore === null ? after : before, required),
    toFraction: ceuFillFraction(after, required),
  };
}
