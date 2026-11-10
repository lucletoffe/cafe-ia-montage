import {describe, expect, it} from 'vitest';
import type {Shot, Word} from '../src/edl';
import {mixRect, pageAt, paginate, previousShot, rectFor, roleOf, shotAt, splitLines, wordState, type LayoutRects} from '../src/timeline';

const word = (text: string, start: number, end: number): Word => ({text, start, end});
const shots: Shot[] = [
  {from: 0, to: 2, layout: 'solo', main: 'a', reaction: 'b'},
  {from: 2, to: 4, layout: 'duo', main: 'a', reaction: 'b'},
  {from: 5, to: 6, layout: 'solo', main: 'b'},
];

describe('plans', () => {
  it('trouve le plan courant, borne de fin exclue', () => {
    expect(shotAt(shots, 1.99)?.layout).toBe('solo');
    expect(shotAt(shots, 2)?.layout).toBe('duo');
    expect(shotAt(shots, 4.5)).toBeUndefined();
  });

  it('ne chaîne une bascule qu’entre plans contigus', () => {
    expect(previousShot(shots, shots[1])).toBe(shots[0]);
    expect(previousShot(shots, shots[2])).toBeUndefined();
  });

  it('donne le rôle de chaque intervenant', () => {
    expect(roleOf(shots[0], 'a')).toBe('main');
    expect(roleOf(shots[0], 'b')).toBe('reaction');
    expect(roleOf(shots[2], 'a')).toBe('hidden');
    expect(roleOf(undefined, 'a')).toBe('hidden');
  });

  it('place les intervenants selon la mise en page, et interpole pendant la bascule', () => {
    const rects: LayoutRects = {
      solo: {main: {x: 0, y: 0, w: 100, h: 100}, reaction: {x: 80, y: 80, w: 20, h: 20}},
      duo: {main: {x: 0, y: 0, w: 50, h: 60}, reaction: {x: 50, y: 0, w: 50, h: 60}},
    };
    expect(rectFor(rects, shots[1], 'reaction')).toEqual({x: 50, y: 0, w: 50, h: 60});
    expect(rectFor(rects, shots[2], 'hidden')).toBeUndefined();
    expect(mixRect(rects.solo.reaction, rects.duo.reaction, 0.5)).toEqual({x: 65, y: 40, w: 35, h: 40});
  });
});

describe('sous-titres', () => {
  const words = [word('Donc', 0, 0.2), word('ça', 0.25, 0.4), word('marche.', 0.45, 0.9), word('Ensuite', 1.0, 1.3), word('après', 2.2, 2.5)];

  it('coupe les pages sur la ponctuation forte et sur les silences', () => {
    const pages = paginate(words, 30, 0.45);
    expect(pages.map((page) => page.words.map((w) => w.text).join(' '))).toEqual(['Donc ça marche.', 'Ensuite', 'après']);
  });

  it('garde une page affichée jusqu’à la suivante, sans dépasser 0,6 s après le dernier mot', () => {
    const [first, second] = paginate(words, 30, 0.45);
    expect(first.end).toBeCloseTo(0.92);
    expect(second.end).toBeCloseTo(1.9);
    expect(pageAt(paginate(words), 1.95)).toBeUndefined();
  });

  it('équilibre deux lignes quand la page dépasse la largeur', () => {
    const long = ['beaucoup', 'de', 'choses', 'qui', 'se', 'ressemblent'].map((text, i) => word(text, i, i + 0.5));
    const lines = splitLines(long, 20);
    expect(lines.map((line) => line.map((w) => w.text).join(' '))).toEqual(['beaucoup de choses', 'qui se ressemblent']);
  });

  it('classe un mot passé, prononcé ou à venir', () => {
    expect(wordState(words[1], 0.1)).toBe('future');
    expect(wordState(words[1], 0.3)).toBe('active');
    expect(wordState(words[1], 0.4)).toBe('past');
  });
});
