import React from 'react';
import {useVideoConfig} from 'remotion';
import {appear, wipe} from '../motion';
import type {Theme} from '../themes';

// Accroche / titre : lignes qui entrent l'une après l'autre ; la ligne `accent` prend la couleur d'accent.
export const Title: React.FC<{lines: string[]; accent?: number; from: number; to: number; t: number; theme: Theme; top?: number; size?: number}> = ({
  lines,
  accent = lines.length - 1,
  from,
  to,
  t,
  theme,
  top = 150,
  size = theme.hookSize,
}) => {
  const {fps} = useVideoConfig();
  const exit = 1 - appear(t, to - theme.motion.transition, fps, theme);
  if (t < from || t >= to) return null;
  return (
    <div style={{position: 'absolute', left: 46, right: 46, top, opacity: exit}}>
      {lines.map((line, index) => {
        const p = appear(t, from + index * 0.12, fps, theme);
        const isAccent = index === accent;
        const style: React.CSSProperties = {
          fontFamily: theme.fonts.display,
          fontWeight: theme.displayWeight,
          fontSize: isAccent ? size * 1.2 : size,
          lineHeight: 1.08,
          letterSpacing: theme.uppercaseDisplay ? -0.5 : -1,
          textTransform: theme.uppercaseDisplay ? 'uppercase' : 'none',
          color: isAccent ? theme.colors.accent : theme.colors.text,
          whiteSpace: 'nowrap',
        };
        const motion: React.CSSProperties =
          theme.name === 'undust' ? {clipPath: wipe(p)} : {opacity: p, transform: `translateY(${(1 - p) * 24}px)`};
        return (
          <div key={line} style={{...style, ...motion}}>
            {line}
          </div>
        );
      })}
    </div>
  );
};
