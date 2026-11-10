// Description d'un short : ce que les agents remplissent. Tous les temps sont en secondes de composition.
// Les chemins de médias sont relatifs au dossier public passé à Remotion (--public-dir), hors dépôt.

export type ThemeName = 'undust' | 'tartiflette';

export type Speaker = {
  id: string;
  name: string;
  video: string;
  // Instant de la source vidéo affiché à t = 0 (synchro lèvres déjà corrigée en amont).
  videoStart?: number;
  // Point du cadre source à garder au centre quand on recadre (0..1).
  focus?: {x: number; y: number};
  zoom?: number;
};

export type Layout = 'solo' | 'duo';

export type Shot = {
  from: number;
  to: number;
  layout: Layout;
  main: string;
  reaction?: string;
};

export type Word = {text: string; start: number; end: number; speaker?: string};

export type CardItem = {label: string; icon?: string; at: number};

export type Edl = {
  version: 1;
  theme: ThemeName;
  fps: number;
  width: number;
  height: number;
  durationInSeconds: number;
  header: {brand: string; label: string};
  footer?: string;
  audio?: {src: string; volume?: number};
  speakers: Speaker[];
  shots: Shot[];
  hook?: {from: number; to: number; lines: string[]; accent?: number};
  words: Word[];
  captions?: {maxChars?: number; maxGap?: number};
  cards?: {from: number; to: number; title: string[]; items: CardItem[]; note?: string};
  signature?: {from: number; lines: string[]; url?: string};
};

const isInterval = (from: number, to: number) => Number.isFinite(from) && Number.isFinite(to) && from < to;

// Renvoie la liste des erreurs (vide = EDL utilisable). Les agents la lisent pour corriger leur JSON.
export const validateEdl = (edl: Edl): string[] => {
  const errors: string[] = [];
  const ids = new Set(edl.speakers.map((speaker) => speaker.id));
  if (edl.version !== 1) errors.push(`version ${edl.version} inconnue (attendu 1)`);
  if (!['undust', 'tartiflette'].includes(edl.theme)) errors.push(`thème inconnu : ${edl.theme}`);
  if (!(edl.fps > 0) || !(edl.durationInSeconds > 0)) errors.push('fps et durationInSeconds doivent être positifs');
  if (ids.size !== edl.speakers.length) errors.push('identifiants de locuteurs en double');
  edl.shots.forEach((shot, index) => {
    if (!isInterval(shot.from, shot.to)) errors.push(`plan ${index} : intervalle invalide`);
    if (!ids.has(shot.main)) errors.push(`plan ${index} : locuteur principal inconnu « ${shot.main} »`);
    if (shot.reaction && !ids.has(shot.reaction)) errors.push(`plan ${index} : réaction inconnue « ${shot.reaction} »`);
    if (shot.reaction === shot.main) errors.push(`plan ${index} : la réaction doit être un autre intervenant`);
    const next = edl.shots[index + 1];
    if (next && next.from < shot.to) errors.push(`plans ${index} et ${index + 1} se chevauchent`);
  });
  edl.words.forEach((word, index) => {
    if (!isInterval(word.start, word.end)) errors.push(`mot ${index} « ${word.text} » : timing invalide`);
    const previous = edl.words[index - 1];
    if (previous && word.start < previous.start) errors.push(`mot ${index} « ${word.text} » : hors ordre`);
  });
  const last = edl.words.at(-1);
  if (last && last.end > edl.durationInSeconds) errors.push('des mots dépassent la durée');
  if (edl.cards) {
    if (!isInterval(edl.cards.from, edl.cards.to)) errors.push('cartes : intervalle invalide');
    edl.cards.items.forEach((item) => {
      if (item.at < edl.cards!.from || item.at > edl.cards!.to) errors.push(`carte « ${item.label} » hors de son intervalle`);
    });
  }
  return errors;
};

export const toFrames = (seconds: number, fps: number) => Math.round(seconds * fps);
