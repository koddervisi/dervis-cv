import { Font } from '@react-pdf/renderer';

let registeredBase: string | null = null;

function joinFontPath(base: string, file: string): string {
  const cleanBase = base.replace(/[\\/]+$/, '');
  return `${cleanBase}/${file}`;
}

export function registerPdfFonts(basePath = '/fonts'): void {
  if (registeredBase === basePath) return;
  registeredBase = basePath;

  Font.register({
    family: 'IBMPlexSans',
    fonts: [
      { src: joinFontPath(basePath, 'IBMPlexSans-Regular.ttf'), fontWeight: 400 },
      { src: joinFontPath(basePath, 'IBMPlexSans-Italic.ttf'), fontWeight: 400, fontStyle: 'italic' },
      { src: joinFontPath(basePath, 'IBMPlexSans-Medium.ttf'), fontWeight: 500 },
      { src: joinFontPath(basePath, 'IBMPlexSans-SemiBold.ttf'), fontWeight: 600 },
      { src: joinFontPath(basePath, 'IBMPlexSans-Bold.ttf'), fontWeight: 700 },
    ],
  });

  Font.register({
    family: 'IBMPlexSerif',
    fonts: [
      { src: joinFontPath(basePath, 'IBMPlexSerif-Regular.ttf'), fontWeight: 400 },
      { src: joinFontPath(basePath, 'IBMPlexSerif-SemiBold.ttf'), fontWeight: 600 },
    ],
  });

  Font.register({
    family: 'IBMPlexMono',
    fonts: [
      { src: joinFontPath(basePath, 'IBMPlexMono-Regular.ttf'), fontWeight: 400 },
      { src: joinFontPath(basePath, 'IBMPlexMono-Medium.ttf'), fontWeight: 500 },
    ],
  });

  // Prevent English hyphenation rules from splitting Turkish words awkwardly in ATS output.
  Font.registerHyphenationCallback((word) => [word]);
}
