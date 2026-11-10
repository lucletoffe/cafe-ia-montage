import React, {useMemo} from 'react';
import type {Word} from '../edl';
import type {Theme} from '../themes';
import {pageAt, paginate, wordState} from '../timeline';

// Sous-titres mot à mot : la page courante (≤ 2 lignes), le mot prononcé mis en avant.
export const Captions: React.FC<{words: Word[]; t: number; theme: Theme; maxChars?: number; maxGap?: number; top?: number}> = ({
  words,
  t,
  theme,
  maxChars,
  maxGap,
  top = 1066,
}) => {
  const pages = useMemo(() => paginate(words, maxChars, maxGap), [words, maxChars, maxGap]);
  const page = pageAt(pages, t);
  if (!page) return null;
  const {colors} = theme;
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top, height: 116, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 6}}>
      {page.lines.map((line, index) => (
        <div key={index} style={{display: 'flex', gap: 10, fontFamily: theme.fonts.body, fontWeight: theme.name === 'undust' ? 500 : 600, fontSize: theme.captionSize, lineHeight: 1.15}}>
          {line.map((word) => {
            const state = wordState(word, t);
            const active = state === 'active';
            const highlight: React.CSSProperties =
              theme.name === 'undust' && active
                ? {background: colors.accent, color: colors.onAccent, padding: '0 4px', margin: '0 -4px'}
                : {color: active ? colors.accent : colors.text};
            return (
              <span key={`${word.start}-${word.text}`} style={{opacity: state === 'future' ? 0.4 : 1, ...highlight}}>
                {word.text}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
