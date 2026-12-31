import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const source = path.join(root, 'staging', 'aistudio');
const destination = path.join(root, 'public', 'assets', 'aistudio');
const geminiApiKey = process.env.GEMINI_API_KEY;

// This script stages already-generated assets. The key is read for future
// authenticated generation steps but is never printed, persisted or bundled.
console.log(geminiApiKey ? 'Gemini credential detected.' : 'Gemini credential not configured; staging local assets only.');

if (!fs.existsSync(source)) {
  console.log('No staging/aistudio directory found; nothing to copy.');
  process.exit(0);
}

const allowed = /\.(png|jpe?g|webp|gif)$/i;
fs.mkdirSync(destination, { recursive: true });

for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
  if (!entry.isFile() || !allowed.test(entry.name)) continue;
  fs.copyFileSync(path.join(source, entry.name), path.join(destination, entry.name));
  console.log(`Staged: ${entry.name}`);
}

console.log('AI Studio asset staging completed.');
