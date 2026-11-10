// Deux directions validées : undust (typo forte, masques droits) et Tartiflette (cartes souples, tasse).
// Polices et marques : fichiers dans le dossier public (hors dépôt), voir README.
import type {ThemeName} from './edl';
import type {LayoutRects} from './timeline';

export type FontFile = {family: string; file: string; weight: string};

export type Theme = {
  name: ThemeName;
  colors: {bg: string; surface: string; line: string; text: string; soft: string; accent: string; second: string; onAccent: string};
  fonts: {display: string; body: string; mono: string; files: FontFile[]};
  displayWeight: number;
  uppercaseDisplay: boolean;
  radius: number;
  frameBorder: string;
  reactionBorder: string;
  rects: LayoutRects;
  // Resserrement du cadre par mise en page (les tuiles du duo sont plus petites).
  zoom: Record<keyof LayoutRects, number>;
  hookSize: number;
  captionSize: number;
  // Ressort des bascules : souple (Tartiflette) ou sec (undust).
  motion: {damping: number; stiffness: number; transition: number};
};

const W = 720;
const M = 48;

export const themes: Record<ThemeName, Theme> = {
  tartiflette: {
    name: 'tartiflette',
    colors: {bg: '#17130F', surface: '#221C16', line: '#3A3026', text: '#F3EAD9', soft: '#CBBDA6', accent: '#F2B705', second: '#C0703A', onAccent: '#17130F'},
    fonts: {
      display: 'Bricolage Grotesque',
      body: 'DM Sans',
      mono: 'DM Sans',
      files: [
        {family: 'Bricolage Grotesque', file: 'fonts/bricolage-grotesque-latin-opsz.woff2', weight: '200 800'},
        {family: 'DM Sans', file: 'fonts/dm-sans-latin-opsz.woff2', weight: '100 1000'},
      ],
    },
    displayWeight: 800,
    uppercaseDisplay: false,
    radius: 30,
    frameBorder: '#C0703A',
    reactionBorder: '#F2B705',
    rects: {
      solo: {main: {x: M, y: 318, w: W - 2 * M, h: 690}, reaction: {x: 452, y: 812, w: 196, h: 236}},
      duo: {main: {x: M, y: 300, w: 302, h: 368}, reaction: {x: 370, y: 300, w: 302, h: 368}},
    },
    zoom: {solo: 1, duo: 1.4},
    hookSize: 60,
    captionSize: 40,
    motion: {damping: 16, stiffness: 120, transition: 0.45},
  },
  undust: {
    name: 'undust',
    colors: {bg: '#0F1017', surface: '#1C1D26', line: '#2E3040', text: '#F5F5F3', soft: '#A9AAB4', accent: '#FB5102', second: '#00A5B0', onAccent: '#0F1017'},
    fonts: {
      display: 'Aspekta',
      body: 'Aspekta',
      mono: 'JetBrains Mono',
      files: [
        {family: 'Aspekta', file: 'fonts/Aspekta-500.woff2', weight: '500'},
        {family: 'Aspekta', file: 'fonts/Aspekta-900.woff2', weight: '900'},
        {family: 'JetBrains Mono', file: 'fonts/JetBrainsMono-400.woff2', weight: '400'},
        {family: 'JetBrains Mono', file: 'fonts/JetBrainsMono-700.woff2', weight: '700'},
      ],
    },
    displayWeight: 900,
    uppercaseDisplay: true,
    radius: 0,
    frameBorder: '#FB5102',
    reactionBorder: '#00A5B0',
    rects: {
      solo: {main: {x: M, y: 318, w: W - 2 * M, h: 690}, reaction: {x: 448, y: 812, w: 200, h: 236}},
      duo: {main: {x: M, y: 300, w: 306, h: 368}, reaction: {x: 366, y: 300, w: 306, h: 368}},
    },
    zoom: {solo: 1, duo: 1.4},
    hookSize: 50,
    captionSize: 38,
    motion: {damping: 30, stiffness: 260, transition: 0.3},
  },
};
