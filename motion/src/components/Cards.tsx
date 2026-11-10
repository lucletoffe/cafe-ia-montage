import React from 'react';
import {useVideoConfig} from 'remotion';
import type {CardItem, Edl} from '../edl';
import {appear, wipe} from '../motion';
import type {Theme} from '../themes';

// Icônes de la métaphore prononcée (patates, lardons, fromage) ; tout autre nom → pastille.
const Icon: React.FC<{name?: string; theme: Theme}> = ({name, theme}) => {
  const {accent, second, bg} = theme.colors;
  if (name === 'patate') {
    return (
      <svg width="84" height="64" viewBox="-42 -32 84 64">
        <ellipse rx="38" ry="27" transform="rotate(-14)" fill={second} />
        <circle cx="-12" cy="-6" r="3.2" fill={bg} />
        <circle cx="10" cy="10" r="3.2" fill={bg} />
        <circle cx="20" cy="-9" r="3.2" fill={bg} />
      </svg>
    );
  }
  if (name === 'lardons') {
    return (
      <svg width="84" height="64" viewBox="-42 -32 84 64">
        <g transform="rotate(12)">
          <rect x="-38" y="-24" width="76" height="18" rx="7" fill={second} />
          <rect x="-31" y="4" width="76" height="18" rx="7" fill={second} />
        </g>
      </svg>
    );
  }
  if (name === 'fromage') {
    return (
      <svg width="84" height="64" viewBox="-42 -32 84 64">
        <path d="M-39 29 L-16 -31 L42 29 Z" fill={accent} />
        <circle cx="-5" cy="6" r="5" fill={bg} />
        <circle cx="13" cy="18" r="4" fill={bg} />
      </svg>
    );
  }
  return <div style={{width: 22, height: 22, borderRadius: theme.radius ? 11 : 0, background: accent}} />;
};

const SoftCards: React.FC<{items: CardItem[]; t: number; theme: Theme; top: number}> = ({items, t, theme, top}) => {
  const {fps} = useVideoConfig();
  const size = 190;
  const gap = (624 - size * items.length) / Math.max(1, items.length - 1);
  const arrived = items.filter((item) => t >= item.at).length;
  return (
    <>
      <svg style={{position: 'absolute', left: 0, top: 0}} width={720} height={1280}>
        {items.slice(1).map((item, index) => {
          const p = appear(t, item.at, fps, theme);
          const x1 = 48 + index * (size + gap) + size / 2;
          const x2 = x1 + (size + gap) * p;
          const y = top + size / 2 + (index % 2 === 0 ? 0 : 40);
          return p > 0 ? <line key={item.label} x1={x1} y1={y} x2={x2} y2={y + (index % 2 === 0 ? 40 : -40) * p} stroke={theme.colors.second} strokeWidth={3} /> : null;
        })}
      </svg>
      {items.map((item, index) => {
        const p = appear(t, item.at, fps, theme);
        const y = top + (index % 2 === 1 ? 80 : 0);
        return (
          <div
            key={item.label}
            style={{
              position: 'absolute',
              left: 48 + index * (size + gap),
              top: y,
              width: size,
              height: size,
              borderRadius: theme.radius,
              background: p > 0 ? theme.colors.surface : 'transparent',
              border: `2px solid ${index === arrived - 1 ? theme.colors.accent : theme.colors.line}`,
              opacity: Math.min(1, 0.25 + p),
              transform: `scale(${0.85 + 0.15 * p})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
            }}
          >
            <div style={{opacity: p}}>
              <Icon name={item.icon} theme={theme} />
            </div>
            <div style={{opacity: p, fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 30, color: theme.colors.text}}>{item.label}</div>
          </div>
        );
      })}
    </>
  );
};

const StraightRows: React.FC<{items: CardItem[]; t: number; theme: Theme; top: number}> = ({items, t, theme, top}) => {
  const {fps} = useVideoConfig();
  const arrived = items.filter((item) => t >= item.at).length;
  return (
    <>
      {items.map((item, index) => {
        const p = appear(t, item.at, fps, theme);
        const current = index === arrived - 1;
        const y = top + index * 84;
        return (
          <React.Fragment key={item.label}>
            {index > 0 ? <div style={{position: 'absolute', left: 70, top: y - 16, width: 3, height: 16 * p, background: theme.colors.second}} /> : null}
            <div
              style={{
                position: 'absolute',
                left: 48,
                top: y,
                width: 624,
                height: 68,
                clipPath: wipe(p),
                background: current ? theme.colors.text : theme.colors.surface,
                display: 'flex',
                alignItems: 'center',
                padding: '0 22px',
                gap: 24,
              }}
            >
              <span style={{fontFamily: theme.fonts.mono, fontSize: 15, color: current ? theme.colors.onAccent : theme.colors.soft}}>
                {String(index + 1).padStart(2, '0')}
              </span>
              <span style={{flex: 1, fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 30, textTransform: 'uppercase', color: current ? theme.colors.onAccent : theme.colors.text}}>
                {item.label}
              </span>
              <span style={{width: 16, height: 16, background: current ? theme.colors.accent : theme.colors.text}} />
            </div>
          </React.Fragment>
        );
      })}
    </>
  );
};

// Liste / cartes qui apparaissent sur les mots : douces (Tartiflette) ou lignes à masque droit (undust).
export const Cards: React.FC<{cards: NonNullable<Edl['cards']>; t: number; theme: Theme; top?: number}> = ({cards, t, theme, top = 712}) => {
  const {fps} = useVideoConfig();
  if (t < cards.from || t >= cards.to) return null;
  const exit = 1 - appear(t, cards.to - theme.motion.transition, fps, theme);
  const Body = theme.name === 'undust' ? StraightRows : SoftCards;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <Body items={cards.items} t={t} theme={theme} top={top} />
      {cards.note ? (
        <div style={{position: 'absolute', left: 48, top: top + 290, fontFamily: theme.fonts.body, fontWeight: 500, fontSize: 26, color: theme.colors.soft, opacity: appear(t, cards.items.at(-1)?.at ?? cards.from, fps, theme)}}>
          {cards.note}
        </div>
      ) : null}
    </div>
  );
};
