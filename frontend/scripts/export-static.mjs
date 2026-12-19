// Runs after `vite build`. Static hosts (Netlify) have no Flask, so this writes the public
// part of db.json and the CV into dist/; netlify.toml rewrites /api/* to these files.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..', '..');
const dist = resolve(here, '..', 'dist');

const REQUIRED = ['profile', 'stats', 'differentiators', 'services', 'tools', 'skills', 'experience', 'places', 'process', 'education', 'testimonials'];
const CV_SOURCE = join(root, 'Ruth_Kamau_CV.docx');

function fail(message) {
  console.error(`export-static: ${message}`);
  process.exit(1);
}

if (!existsSync(join(dist, 'index.html'))) fail('dist/index.html not found; run `vite build` first.');

const { messages: _private, ...portfolio } = JSON.parse(readFileSync(join(root, 'db.json'), 'utf8'));

const missingKeys = REQUIRED.filter((key) => !(key in portfolio));
if (missingKeys.length) fail(`db.json is missing: ${missingKeys.join(', ')}`);

const images = [
  portfolio.profile.workSetupImage?.src,
  portfolio.profile.photo?.src,
  ...portfolio.services.flatMap((s) => [s.image?.src, s.icon3d]),
  ...portfolio.places.map((p) => p.image?.src),
  ...(portfolio.samples?.items ?? []).flatMap((s) => [s.image?.src, s.pdf]),
].filter(Boolean);
const missingImages = images.filter((src) => !existsSync(join(dist, src)));
if (missingImages.length) fail(`images or sample files referenced in db.json are not in the build: ${missingImages.join(', ')}`);

if (!existsSync(CV_SOURCE)) fail(`CV not found at ${CV_SOURCE}`);

mkdirSync(join(dist, 'data'), { recursive: true });
writeFileSync(join(dist, 'data', 'portfolio.json'), JSON.stringify(portfolio));
mkdirSync(join(dist, 'cv'), { recursive: true });
copyFileSync(CV_SOURCE, join(dist, 'cv', 'Ruth_Kamau_CV.docx'));

console.log(`export-static: wrote data/portfolio.json (${images.length} images verified) and cv/Ruth_Kamau_CV.docx`);
