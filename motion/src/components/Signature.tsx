import React from 'react';
import {Img, staticFile, useVideoConfig} from 'remotion';
import type {Edl} from '../edl';
import {appear, wipe} from '../motion';
import type {Theme} from '../themes';

// Signature de fin : phrase de marque, objet (tasse / carré + logo), adresse.
export const Signature: React.FC<{signature: NonNullable<Edl['signature']>; t: number; theme: Theme}> = ({signature, t, theme}) => {
  const {fps} = useVideoConfig();
  if (t < signature.from) return null;
  const p = appear(t, signature.from, fps, theme);
  const {colors, fonts} = theme;
  const line = (text: string, index: number) => {
    const q = appear(t, signature.from + index * 0.12, fps, theme);
    const accent = index === signature.lines.length - 1;
    return (
      <div
        key={text}
        style={{
          fontFamily: fonts.display,
          fontWeight: theme.displayWeight,
          fontSize: theme.name === 'undust' ? 76 : 92,
          lineHeight: 1.04,
          textTransform: theme.uppercaseDisplay ? 'uppercase' : 'none',
          color: accent ? colors.accent : colors.text,
          ...(theme.name === 'undust' ? {clipPath: wipe(q)} : {opacity: q, transform: `translateY(${(1 - q) * 30}px)`}),
        }}
      >
        {text}
      </div>
    );
  };
  if (theme.name === 'undust') {
    return (
      <div style={{position: 'absolute', inset: 0, background: colors.bg, opacity: Math.min(1, p * 2)}}>
        <div style={{position: 'absolute', left: 48, top: 230, width: 48 * p, height: 48, background: colors.accent}} />
        <div style={{position: 'absolute', left: 46, top: 340}}>{signature.lines.map(line)}</div>
        <Img src={staticFile('brand/undust.svg')} style={{position: 'absolute', left: 48, top: 820, height: 76, clipPath: wipe(appear(t, signature.from + 0.3, fps, theme))}} />
        {signature.url ? (
          <div style={{position: 'absolute', left: 50, top: 930, fontFamily: fonts.mono, fontSize: 18, letterSpacing: 1, color: colors.soft}}>{signature.url}</div>
        ) : null}
      </div>
    );
  }
  return (
    <div style={{position: 'absolute', inset: 0, background: colors.bg, opacity: Math.min(1, p * 2)}}>
      <div style={{position: 'absolute', left: 46, top: 300}}>{signature.lines.map(line)}</div>
      <Img src={staticFile('brand/tasse.svg')} style={{position: 'absolute', left: 270, top: 600 + 24 * (1 - p), width: 180, opacity: p}} />
      {signature.url ? (
        <div style={{position: 'absolute', left: 48, top: 990, fontFamily: fonts.display, fontWeight: 800, fontSize: 66, color: colors.text}}>{signature.url}</div>
      ) : null}
    </div>
  );
};
