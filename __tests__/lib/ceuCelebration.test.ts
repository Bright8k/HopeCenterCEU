import { buildCelebration, ceuFillFraction } from '@/lib/ceuCelebration';

describe('ceuFillFraction', () => {
  it('scales earned against required and clamps to 0..1', () => {
    expect(ceuFillFraction(6, 12)).toBe(0.5);
    expect(ceuFillFraction(40, 32)).toBe(1);
    expect(ceuFillFraction(-1, 12)).toBe(0);
  });

  it('is full for roles with no requirement', () => {
    expect(ceuFillFraction(0, 0)).toBe(1);
  });
});

describe('buildCelebration', () => {
  it('celebrates a course that does not reach the goal', () => {
    const c = buildCelebration({ earnedBefore: 4, ceuValue: 2, required: 12, creditEarned: true });
    expect(c.kind).toBe('course');
    expect(c.earnedAfter).toBe(6);
    expect(c.fromFraction).toBeCloseTo(4 / 12);
    expect(c.toFraction).toBe(0.5);
  });

  it('celebrates the requirement when this course crosses it', () => {
    const c = buildCelebration({ earnedBefore: 11, ceuValue: 1.5, required: 12, creditEarned: true });
    expect(c.kind).toBe('requirement');
    expect(c.toFraction).toBe(1);
  });

  it('does not re-celebrate the requirement once already met', () => {
    expect(buildCelebration({ earnedBefore: 12, ceuValue: 1, required: 12, creditEarned: true }).kind).toBe('course');
  });

  it('adds nothing for a retake of an already-passed course', () => {
    const c = buildCelebration({ earnedBefore: 11, ceuValue: 2, required: 12, creditEarned: false });
    expect(c.kind).toBe('course');
    expect(c.ceuValue).toBe(0);
    expect(c.earnedAfter).toBe(11);
  });

  it('never claims the requirement for roles without one', () => {
    expect(buildCelebration({ earnedBefore: 0, ceuValue: 1, required: 0, creditEarned: true }).kind).toBe('course');
  });

  it('skips the fill and goal check when prior progress is unknown', () => {
    const c = buildCelebration({ earnedBefore: null, ceuValue: 12, required: 12, creditEarned: true });
    expect(c.kind).toBe('course');
    expect(c.fromFraction).toBe(c.toFraction);
  });
});
