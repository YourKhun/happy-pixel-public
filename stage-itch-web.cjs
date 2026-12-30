'use strict';
// Cross-platform HTML5 staging script for Happy Pixel Public itch.io / butler deploys.
// Never deletes parent dist-itch/ archives; only recreates the specified output directory.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = process.cwd();
const args = process.argv.slice(2);

let outArg = path.join('dist-itch', 'web-stage');
let tagArg = '';
let skipBuild = false;

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--out') {
    if (!args[i + 1]) throw new Error('Missing value for --out');
    outArg = args[++i];
  } else if (a === '--tag') {
    if (!args[i + 1]) throw new Error('Missing value for --tag');
    tagArg = args[++i];
  } else if (a === '--no-build') {
    skipBuild = true;
  } else {
    throw new Error('Unknown argument: ' + a);
  }
}

const outDir = path.resolve(root, outArg);
if (outDir === root || outDir === path.dirname(outDir)) {
  throw new Error('Refusing unsafe output directory: ' + outDir);
}

if (!skipBuild) {
  execFileSync(process.execPath, [path.join(root, 'build.cjs')], { stdio: 'inherit' });
}

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'version.json'), 'utf8'));
const version = String(pkg.version || '');

if (!/^\d+\.\d+\.\d+$/.test(version)) {
  throw new Error('Invalid package.json version: ' + version);
}
if (manifest.version !== version) {
  throw new Error(`version.json mismatch: expected ${version}, got ${manifest.version}`);
}
if (tagArg && tagArg !== 'v' + version) {
  throw new Error(`Tag mismatch: expected v${version}, got ${tagArg}`);
}

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const needle of [
  `GAME_VERSION='${version}'`,
  "RELEASE_CHANNEL='A'",
  "DB_NAME='HappyPixelPublic'"
]) {
  if (!html.includes(needle)) {
    throw new Error('Built index.html missing expected marker: ' + needle);
  }
}

const forbidden = [
  'Pamela',
  'xixixixi',
  'HAPPY NEW YEAARHHHHHHSSSS',
  'kita berdua',
  'alamat favoritku',
  'rumah di sebelahmu'
];
for (const bad of forbidden) {
  if (html.includes(bad)) {
    throw new Error('Private string detected in index.html: ' + bad);
  }
}

const files = [
  'index.html',
  'version.json',
  'manifest.webmanifest',
  'surat.json',
  'sw.js',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png'
];

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const rel of files) {
  const src = path.join(root, rel);
  const dst = path.join(outDir, rel);
  if (!fs.existsSync(src)) {
    throw new Error('Missing required HTML5 file: ' + rel);
  }
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  const srcSize = fs.statSync(src).size;
  const dstSize = fs.statSync(dst).size;
  if (srcSize !== dstSize) {
    throw new Error(`Byte size mismatch for ${rel}: ${srcSize} != ${dstSize}`);
  }
}

if (process.env.GITHUB_OUTPUT) {
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `version=${version}\n`, 'utf8');
}

console.log(`STAGED Happy Pixel Public v${version} -> ${outDir} (${files.length} files)`);
