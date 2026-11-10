import React from 'react';
import {Composition, type CalculateMetadataFunction} from 'remotion';
import exemple from '../examples/edl-exemple.json';
import {toFrames, validateEdl, type Edl} from './edl';
import {Short} from './Short';

// Dimensions et durée viennent de l'EDL passée par --props ; une EDL invalide arrête le rendu avec la liste des erreurs.
const metadata: CalculateMetadataFunction<Edl> = ({props}) => {
  const errors = validateEdl(props);
  if (errors.length) throw new Error(`EDL invalide :\n- ${errors.join('\n- ')}`);
  return {fps: props.fps, width: props.width, height: props.height, durationInFrames: toFrames(props.durationInSeconds, props.fps)};
};

export const Root: React.FC = () => (
  <Composition
    id="Short"
    component={Short}
    defaultProps={exemple as Edl}
    calculateMetadata={metadata}
    fps={30}
    width={720}
    height={1280}
    durationInFrames={300}
  />
);
