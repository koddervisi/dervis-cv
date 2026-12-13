import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { unlinkSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const entry = path.join(__dirname, 'verify.tsx');
const outfile = path.join(__dirname, '.verify.bundle.mjs');

await build({
  entryPoints: [entry],
  outfile,
  bundle: true,
  platform: 'node',
  format: 'esm',
  jsx: 'automatic',
  packages: 'external',
});

try {
  execFileSync(process.execPath, [outfile], { stdio: 'inherit' });
} finally {
  try {
    unlinkSync(outfile);
  } catch {
    // ignore cleanup errors
  }
}
