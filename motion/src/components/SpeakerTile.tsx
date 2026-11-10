import React from 'react';
import {OffthreadVideo, staticFile, useVideoConfig} from 'remotion';
import type {Shot, Speaker} from '../edl';
import {appear} from '../motion';
import type {Theme} from '../themes';
import {mixRect, previousShot, rectFor, roleOf, type Rect, type Role} from '../timeline';

const SOURCE = {w: 1280, h: 720};

// Recadrage « cover » qui garde le point `focus` de la source au centre, sans sortir de l'image.
export const coverCrop = (rect: Rect, focus = {x: 0.5, y: 0.4}, zoom = 1) => {
  const scale = Math.max(rect.w / SOURCE.w, rect.h / SOURCE.h) * zoom;
  const w = SOURCE.w * scale;
  const h = SOURCE.h * scale;
  const clamp = (value: number, min: number) => Math.min(0, Math.max(min, value));
  return {w, h, x: clamp(rect.w / 2 - focus.x * w, rect.w - w), y: clamp(rect.h / 2 - focus.y * h, rect.h - h)};
};

const NameTag: React.FC<{name: string; role: Role; theme: Theme; speaking: boolean}> = ({name, role, theme, speaking}) => {
  const small = role === 'reaction';
  if (theme.name === 'undust') {
    return (
      <div
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          padding: small ? '6px 10px' : '10px 16px',
          background: small ? theme.colors.second : theme.colors.accent,
          color: theme.colors.onAccent,
          fontFamily: small ? theme.fonts.mono : theme.fonts.display,
          fontWeight: small ? 700 : 900,
          fontSize: small ? 13 : 22,
          textTransform: 'uppercase',
          letterSpacing: small ? 0.5 : 0,
        }}
      >
        {name}
      </div>
    );
  }
  return (
    <div
      style={{
        position: 'absolute',
        left: small ? 10 : 20,
        bottom: small ? 10 : 20,
        padding: small ? '5px 11px' : '8px 18px',
        borderRadius: 999,
        background: theme.colors.accent,
        color: theme.colors.onAccent,
        fontFamily: theme.fonts.body,
        fontWeight: 700,
        fontSize: small ? 14 : 22,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}
    >
      {speaking ? <span style={{width: 9, height: 9, borderRadius: 5, background: theme.colors.onAccent}} /> : null}
      {name}
    </div>
  );
};

// Un intervenant : vidéo native recadrée, cartouche du nom ; se déplace d'une mise en page à l'autre aux bascules.
export const SpeakerTile: React.FC<{
  speaker: Speaker;
  shots: Shot[];
  shot: Shot | undefined;
  t: number;
  theme: Theme;
  speaking: boolean;
}> = ({speaker, shots, shot, t, theme, speaking}) => {
  const {fps} = useVideoConfig();
  const role = roleOf(shot, speaker.id);
  const target = rectFor(theme.rects, shot, role);
  const before = shot ? previousShot(shots, shot) : undefined;
  const origin = before ? rectFor(theme.rects, before, roleOf(before, speaker.id)) : undefined;
  const p = shot ? appear(t, shot.from, fps, theme) : 0;
  const lastShot = shots.at(-1);
  const leaving = !shot && lastShot && t >= lastShot.to ? 1 - appear(t, lastShot.to, fps, theme) : 0;
  const leavingRect = lastShot ? rectFor(theme.rects, lastShot, roleOf(lastShot, speaker.id)) : undefined;
  const rect = target ? (origin ? mixRect(origin, target, p) : target) : leavingRect;
  const opacity = target ? (origin ? 1 : p) : leaving;
  if (!rect || opacity <= 0.001) {
    return null;
  }
  const layoutZoom = theme.zoom[(shot ?? lastShot)?.layout ?? 'solo'];
  const crop = coverCrop(rect, speaker.focus, (speaker.zoom ?? 1) * layoutZoom);
  const border = role === 'reaction' ? theme.reactionBorder : theme.frameBorder;
  const radius = role === 'reaction' ? theme.radius * 0.8 : theme.radius;
  return (
    <div style={{position: 'absolute', left: rect.x, top: rect.y, width: rect.w, height: rect.h, opacity}}>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: radius, background: theme.colors.surface}}>
        <OffthreadVideo
          src={staticFile(speaker.video)}
          trimBefore={Math.round((speaker.videoStart ?? 0) * fps)}
          muted
          style={{position: 'absolute', left: crop.x, top: crop.y, width: crop.w, height: crop.h}}
        />
      </div>
      {theme.name === 'undust' && role === 'main' ? (
        <div style={{position: 'absolute', left: -8, top: 0, bottom: 0, width: 8, background: border}} />
      ) : (
        <div style={{position: 'absolute', inset: 0, borderRadius: radius, border: `${role === 'reaction' ? 4 : 2}px solid ${border}`}} />
      )}
      <NameTag name={speaker.name} role={role} theme={theme} speaking={speaking} />
    </div>
  );
};
