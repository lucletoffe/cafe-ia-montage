import {spring} from 'remotion';
import type {Theme} from './themes';

// Progression 0 → 1 d'un élément qui entre à `at` (secondes), avec le ressort du thème.
export const appear = (t: number, at: number, fps: number, theme: Theme) =>
  t < at ? 0 : spring({frame: (t - at) * fps, fps, config: {damping: theme.motion.damping, stiffness: theme.motion.stiffness}});

// Révélation par masque droit (undust) : inset de droite qui se referme.
export const wipe = (progress: number) => `inset(0 ${(1 - Math.min(1, Math.max(0, progress))) * 100}% 0 0)`;
