// Rendu déterministe d'un short : images PNG (Remotion) + piste son (Remotion) → encodage ffmpeg à threads fixes.
// L'encodage intégré de Remotion donne des SHA différents d'un rendu à l'autre (écarts invisibles) ;
// les images, elles, sont identiques. Usage : node scripts/render.mjs <edl.json> <dossier-public> <sortie.mp4>
import {execFileSync} from 'node:child_process';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';

const [props, publicDir, output] = process.argv.slice(2).map((arg) => resolve(arg));
if (!output) {
  console.error('usage : node scripts/render.mjs <edl.json> <dossier-public> <sortie.mp4>');
  process.exit(2);
}
const {fps, durationInSeconds} = JSON.parse(readFileSync(props, 'utf8'));
// Remotion numérote les images sur le nombre de chiffres de la dernière.
const digits = String(Math.round(durationInSeconds * fps) - 1).length;
const scratch = mkdtempSync(join(tmpdir(), 'cafe-ia-motion-'));
const remotion = (...args) =>
  execFileSync('npx', ['remotion', 'render', 'src/index.ts', 'Short', ...args, `--props=${props}`, `--public-dir=${publicDir}`, '--log=error'], {
    stdio: 'inherit',
  });
try {
  remotion(join(scratch, 'images'), '--sequence', '--image-format=png');
  remotion(join(scratch, 'son.wav'), '--codec=wav');
  execFileSync('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-framerate', String(fps), '-i', join(scratch, 'images', `element-%0${digits}d.png`),
    '-i', join(scratch, 'son.wav'),
    '-map', '0:v', '-map', '1:a',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-threads', '4',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
    '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:v', '+bitexact', '-flags:a', '+bitexact',
    '-movflags', '+faststart', '-shortest', output,
  ], {stdio: 'inherit'});
} finally {
  rmSync(scratch, {recursive: true, force: true});
}
console.log(output);
