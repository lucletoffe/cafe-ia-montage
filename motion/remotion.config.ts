import {Config} from '@remotion/cli/config';

// Rendu déterministe : images JPEG de qualité fixe, H.264 yuv420p, CRF constant.
// Une seule page de rendu : en parallèle, l'extraction des images vidéo (OffthreadVideo) varie d'un rendu à
// l'autre (écarts invisibles, PSNR > 47 dB, mais SHA différents). Surcharger avec --concurrency si besoin.
Config.setConcurrency(1);
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setCrf(18);
Config.setOverwriteOutput(true);
