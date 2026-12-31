// Copies only the public static site into dist/ so it can be served without
// exposing server-side files such as backend/.env.
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'dist');

// Public files and folders that make up the static site.
const ENTRIES = [
  'index.html',
  'blogs.html',
  'arts.html',
  'My arts.html',
  'cv.pdf',
  'css',
  'js',
  'assets',
];

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const entry of ENTRIES) {
  const src = path.join(root, entry);
  if (!fs.existsSync(src)) {
    console.warn(`skip (missing): ${entry}`);
    continue;
  }
  fs.cpSync(src, path.join(outDir, entry), { recursive: true });
  console.log(`copied ${entry}`);
}

console.log(`Site built into ${outDir}`);
