// Logique temporelle pure (testée) : quel plan, quelle page de sous-titres, où est chaque intervenant.
import type {Layout, Shot, Word} from './edl';

export type Rect = {x: number; y: number; w: number; h: number};
export type Role = 'main' | 'reaction' | 'hidden';

export const shotAt = (shots: Shot[], t: number): Shot | undefined => shots.find((shot) => t >= shot.from && t < shot.to);

export const previousShot = (shots: Shot[], shot: Shot): Shot | undefined => {
  const index = shots.indexOf(shot);
  const previous = shots[index - 1];
  return previous && Math.abs(previous.to - shot.from) < 1e-6 ? previous : undefined;
};

export const roleOf = (shot: Shot | undefined, speakerId: string): Role => {
  if (!shot) return 'hidden';
  if (shot.main === speakerId) return 'main';
  if (shot.reaction === speakerId) return 'reaction';
  return 'hidden';
};

export type Page = {words: Word[]; start: number; end: number; lines: Word[][]};

const endsSentence = (text: string) => /[.!?…]$/.test(text);
const pageLength = (words: Word[]) => words.reduce((sum, word) => sum + word.text.length + 1, 0);

// Découpe les mots en pages de deux lignes au plus : coupure sur ponctuation forte, silence ou longueur.
export const paginate = (words: Word[], maxChars = 30, maxGap = 0.45): Page[] => {
  const groups: Word[][] = [];
  let current: Word[] = [];
  words.forEach((word, index) => {
    const previous = words[index - 1];
    const gapBreak = previous && word.start - previous.end > maxGap;
    if (current.length && (gapBreak || pageLength([...current, word]) > maxChars * 2)) {
      groups.push(current);
      current = [];
    }
    current.push(word);
    if (endsSentence(word.text)) {
      groups.push(current);
      current = [];
    }
  });
  if (current.length) groups.push(current);
  return groups.map((group, index) => {
    const next = groups[index + 1];
    const last = group[group.length - 1];
    const hold = next ? Math.min(next[0].start - 0.08, last.end + 0.6) : last.end + 0.6;
    return {words: group, start: group[0].start - 0.08, end: hold, lines: splitLines(group, maxChars)};
  });
};

// Deux lignes équilibrées : on coupe là où l'écart de longueur est minimal.
export const splitLines = (words: Word[], maxChars: number): Word[][] => {
  if (pageLength(words) <= maxChars) return [words];
  let best = 1;
  let bestScore = Infinity;
  for (let cut = 1; cut < words.length; cut++) {
    const score = Math.abs(pageLength(words.slice(0, cut)) - pageLength(words.slice(cut)));
    if (score < bestScore) {
      bestScore = score;
      best = cut;
    }
  }
  return [words.slice(0, best), words.slice(best)];
};

export const pageAt = (pages: Page[], t: number): Page | undefined => pages.find((page) => t >= page.start && t < page.end);

export type WordState = 'past' | 'active' | 'future';
export const wordState = (word: Word, t: number): WordState => (t < word.start ? 'future' : t < word.end ? 'active' : 'past');

// Cadre d'un intervenant selon la mise en page et son rôle ; les thèmes fournissent les rectangles.
export type LayoutRects = Record<Layout, {main: Rect; reaction: Rect}>;

export const rectFor = (rects: LayoutRects, shot: Shot | undefined, role: Role): Rect | undefined =>
  shot && role !== 'hidden' ? rects[shot.layout][role] : undefined;

export const mixRect = (a: Rect, b: Rect, p: number): Rect => ({
  x: a.x + (b.x - a.x) * p,
  y: a.y + (b.y - a.y) * p,
  w: a.w + (b.w - a.w) * p,
  h: a.h + (b.h - a.h) * p,
});
