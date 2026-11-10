import React from 'react';
import {Img, staticFile} from 'remotion';
import type {Edl} from '../edl';
import type {Theme} from '../themes';

export const Header: React.FC<{edl: Edl; theme: Theme}> = ({edl, theme}) => {
  const {colors, fonts} = theme;
  if (theme.name === 'undust') {
    return (
      <>
        <Img src={staticFile('brand/undust.svg')} style={{position: 'absolute', left: 48, top: 52, height: 34}} />
        <div style={{position: 'absolute', right: 48, top: 60, fontFamily: fonts.mono, fontSize: 15, letterSpacing: 1, color: colors.text}}>
          {edl.header.label}
        </div>
        <div style={{position: 'absolute', left: 48, right: 48, top: 112, height: 2, background: colors.line}} />
      </>
    );
  }
  return (
    <>
      <div style={{position: 'absolute', left: 48, top: 46, fontFamily: fonts.display, fontWeight: 800, fontSize: 31, color: colors.text}}>
        {edl.header.brand}
      </div>
      <div style={{position: 'absolute', right: 63, top: 59, width: 12, height: 12, borderRadius: 6, background: colors.accent}} />
      <div style={{position: 'absolute', left: 48, top: 98, fontFamily: fonts.body, fontWeight: 600, fontSize: 19, letterSpacing: 0.5, color: colors.soft}}>
        {edl.header.label}
      </div>
    </>
  );
};

export const Footer: React.FC<{edl: Edl; theme: Theme; t: number}> = ({edl, theme, t}) => {
  const progress = Math.min(1, t / edl.durationInSeconds);
  return (
    <>
      <div style={{position: 'absolute', left: 48, right: 48, top: 1200, height: 2, background: theme.colors.line}} />
      <div style={{position: 'absolute', left: 48, top: 1200, height: 2, width: 624 * progress, background: theme.colors.accent}} />
      {edl.footer ? (
        <div style={{position: 'absolute', left: 48, top: 1226, fontFamily: theme.fonts.mono, fontSize: 15, letterSpacing: 1, color: theme.colors.soft}}>
          {edl.footer}
        </div>
      ) : null}
    </>
  );
};
