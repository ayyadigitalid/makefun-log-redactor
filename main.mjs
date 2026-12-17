import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const keyPattern = /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const emailPattern = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const cardPattern = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

function sanitize(text) {
  if (text.includes('_')) text = text.replace(keyPattern, '[KEY]');
  if (text.includes('@')) text = text.replace(emailPattern, '[EMAIL]');
  if (/\d/.test(text)) text = text.replace(cardPattern, '[CARD]');
  return text;
}

if (existsSync('/input')) {
  mkdirSync('/output', { recursive: true });
  for (const entry of readdirSync('/input', { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith('.in')) {
      const inputPath = join('/input', entry.name);
      const outputPath = join('/output', `${entry.name.slice(0, -3)}.out`);
      writeFileSync(outputPath, sanitize(readFileSync(inputPath, 'utf8')));
    }
  }
} else {
  process.stdout.write(sanitize(readFileSync(0, 'utf8')));
}
