// eslint-disable-next-line @typescript-eslint/no-require-imports
export const HOPE_CENTER_LOGO = require('@/assets/hc-logo.png') as number;

/** The four letter tiles of the HCBC mark, sampled from the Hope Center logo. */
export const HCBC_TILES = [
  { letter: 'H', color: '#7FB40F', tilt: -7 },
  { letter: 'C', color: '#EC0A2C', tilt: 5 },
  { letter: 'B', color: '#9C0291', tilt: 4 },
  { letter: 'C', color: '#2A7EC6', tilt: -6 },
] as const;
