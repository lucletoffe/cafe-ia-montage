# Motion — composants Remotion du Café IA

Un short vertical (720×1280, 30 i/s) est **entièrement décrit par un JSON** (EDL + timings des mots).
Les agents remplissent ce JSON ; ils ne redessinent pas la vidéo. Deux thèmes : `undust` (typo forte,
masques droits) et `tartiflette` (cartes souples, tasse).

## Composants

| Composant | Rôle | Champ de l'EDL |
|---|---|---|
| `Title` (Hook.tsx) | Accroche / titre, lignes qui entrent l'une après l'autre, ligne d'accent | `hook`, `cards.title` |
| `SpeakerTile` | Locuteur : vidéo native recadrée sur `focus`, cartouche du nom, pastille « parle » | `speakers`, `shots` |
| `SpeakerTile` (rôle `reaction`) | Vignette de réaction du 2e intervenant, synchrone | `shots[].reaction` |
| bascules | Passage animé d'une mise en page à l'autre (`solo` ↔ `duo`), ou d'un locuteur principal à l'autre | `shots[]` contigus |
| `Captions` | Sous-titres mot à mot, pages de 2 lignes, mot prononcé mis en avant | `words`, `captions` |
| `Cards` | Liste / cartes qui apparaissent sur les mots (`at`) | `cards` |
| `Signature` | Fin de marque | `signature` |

Le schéma est dans `src/edl.ts` ; `validateEdl` liste les erreurs (plans qui se chevauchent,
intervenant inconnu, mots hors ordre, carte hors de son intervalle…) et le rendu s'arrête si l'EDL
est invalide. Exemple fictif : `examples/edl-exemple.json`. Tous les temps sont en secondes de
composition ; chaque vidéo de locuteur est supposée **déjà calée** sur t = 0 (y compris la correction
lèvres/voix, voir plus bas) — sinon `videoStart` donne l'instant source affiché à t = 0.

## Rendu

```
npm install
npm test                       # logique de timeline et validation de l'EDL
npm run typecheck
node scripts/render.mjs <edl.json> <dossier-public> <sortie.mp4>
npm run studio -- --public-dir=<dossier-public> --props=<edl.json>   # aperçu interactif
```

`scripts/render.mjs` rend les images en PNG et le son par Remotion, puis encode avec ffmpeg à
réglages fixes : deux rendus de la même EDL donnent le même SHA-256. (L'encodage intégré de
Remotion produisait des écarts invisibles mais des SHA différents.) `ffmpeg` doit être dans le PATH.

## Dossier public (hors dépôt)

Rien de propre à un épisode n'est versionné ici : ni vidéo, ni voix, ni transcription, ni polices,
ni logos. Le dossier passé en `--public-dir` contient :

```
media/   vidéos des locuteurs (1280×720), voix normalisée (wav)
fonts/   Aspekta-500/900.woff2, JetBrainsMono-400/700.woff2,
         bricolage-grotesque-latin-opsz.woff2, dm-sans-latin-opsz.woff2
brand/   undust.svg (wordmark), tasse.svg (Tartiflette)
```

Polices : Aspekta (Ivo Dolenc, nom réservé « Aspekta »), JetBrains Mono, Bricolage Grotesque et
DM Sans sont sous SIL Open Font License 1.1, donc redistribuables avec leur licence. On les garde
pourtant hors dépôt : les fichiers utilisés sont des sous-ensembles woff2 et le dépôt a un miroir
public. Les copier depuis les dépôts de charte, avec leurs fichiers `OFL-*.txt`.

Remotion est sous licence Remotion (gratuite pour les individus et les entreprises de 3 personnes
au plus, licence d'entreprise au-delà) : vérifier qu'elle s'applique avant un usage commercial.

## Synchro lèvres / voix

Les pistes caméra et micro d'un participant sont des egress séparés : leurs départs ne coïncident
pas à l'image près, même quand les horodatages de démarrage sont égaux. Mesurer le décalage
(SyncNet, ou ouverture de bouche vs enveloppe de la voix) sur chaque caméra, retarder ou avancer
la vidéo en conséquence lors de la préparation des médias, puis re-mesurer sur le MP4 final.
