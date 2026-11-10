import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Captions} from './components/Captions';
import {Cards} from './components/Cards';
import {Footer, Header} from './components/Chrome';
import {Title} from './components/Hook';
import {Signature} from './components/Signature';
import {SpeakerTile} from './components/SpeakerTile';
import type {Edl} from './edl';
import {useThemeFonts} from './fonts';
import {themes} from './themes';
import {shotAt} from './timeline';

// Un short complet, entièrement décrit par l'EDL : aucun dessin propre à un épisode ici.
export const Short: React.FC<Edl> = (edl) => {
  const theme = themes[edl.theme];
  useThemeFonts(theme);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const shot = shotAt(edl.shots, t);
  const speakingWord = edl.words.find((word) => t >= word.start && t < word.end);
  const speakingId = speakingWord ? speakingWord.speaker ?? shot?.main : undefined;
  return (
    <AbsoluteFill style={{background: theme.colors.bg}}>
      {edl.audio ? <Audio src={staticFile(edl.audio.src)} volume={edl.audio.volume ?? 1} /> : null}
      <Header edl={edl} theme={theme} />
      {edl.hook ? <Title {...edl.hook} t={t} theme={theme} /> : null}
      {edl.cards ? <Title lines={edl.cards.title} from={edl.cards.from} to={edl.cards.to} t={t} theme={theme} top={150} size={theme.hookSize * 0.8} /> : null}
      {edl.speakers.map((speaker) => (
        <SpeakerTile key={speaker.id} speaker={speaker} shots={edl.shots} shot={shot} t={t} theme={theme} speaking={speakingId === speaker.id} />
      ))}
      {edl.cards ? <Cards cards={edl.cards} t={t} theme={theme} /> : null}
      <Captions words={edl.words} t={t} theme={theme} maxChars={edl.captions?.maxChars} maxGap={edl.captions?.maxGap} />
      {edl.signature ? <Signature signature={edl.signature} t={t} theme={theme} /> : null}
      <Footer edl={edl} theme={theme} t={t} />
    </AbsoluteFill>
  );
};
