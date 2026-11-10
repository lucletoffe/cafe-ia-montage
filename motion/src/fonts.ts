import {loadFont} from '@remotion/fonts';
import {useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import type {Theme} from './themes';

// Bloque le rendu jusqu'au chargement des polices du thème : aucune image ne sort en police de secours.
export const useThemeFonts = (theme: Theme) => {
  useState(() => {
    const handle = delayRender(`polices ${theme.name}`);
    Promise.all(theme.fonts.files.map((font) => loadFont({family: font.family, url: staticFile(font.file), weight: font.weight})))
      .then(() => continueRender(handle))
      .catch((error) => cancelRender(error));
    return handle;
  });
};
