import {describe, expect, it} from 'vitest';
import exemple from '../examples/edl-exemple.json';
import {toFrames, validateEdl, type Edl} from '../src/edl';

const base = exemple as Edl;

describe('validateEdl', () => {
  it('accepte l’exemple livré', () => {
    expect(validateEdl(base)).toEqual([]);
  });

  it('signale un plan qui cite un intervenant inconnu', () => {
    const edl = {...base, shots: [{from: 0, to: 2, layout: 'solo' as const, main: 'inconnu'}]};
    expect(validateEdl(edl)).toContain('plan 0 : locuteur principal inconnu « inconnu »');
  });

  it('refuse une réaction identique au locuteur principal', () => {
    const edl = {...base, shots: [{from: 0, to: 2, layout: 'solo' as const, main: 'a', reaction: 'a'}]};
    expect(validateEdl(edl)).toContain('plan 0 : la réaction doit être un autre intervenant');
  });

  it('signale des plans qui se chevauchent', () => {
    const edl = {...base, shots: [
      {from: 0, to: 3, layout: 'solo' as const, main: 'a'},
      {from: 2.5, to: 4, layout: 'duo' as const, main: 'a', reaction: 'b'},
    ]};
    expect(validateEdl(edl)).toContain('plans 0 et 1 se chevauchent');
  });

  it('signale des mots hors ordre et une carte hors de son intervalle', () => {
    const edl = {
      ...base,
      words: [{text: 'b', start: 1, end: 1.2}, {text: 'a', start: 0.5, end: 0.7}],
      cards: {from: 3, to: 5, title: ['x'], items: [{label: 'Tard', at: 6}]},
    };
    const errors = validateEdl(edl);
    expect(errors).toContain('mot 1 « a » : hors ordre');
    expect(errors).toContain('carte « Tard » hors de son intervalle');
  });
});

describe('toFrames', () => {
  it('arrondit à l’image la plus proche', () => {
    expect(toFrames(14.9, 30)).toBe(447);
    expect(toFrames(0.016, 30)).toBe(0);
  });
});
