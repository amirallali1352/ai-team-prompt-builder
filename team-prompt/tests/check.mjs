// Structural sanity check for the single-file app.
// No dependencies. Run: node tests/check.mjs
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const fail = [];
const ok = [];

const need = [
  ['doctype', /^<!DOCTYPE html>/i],
  ['lang=fa', /<html lang="fa"/],
  ['dir=rtl', /dir="rtl"/],
  ['viewport meta', /name="viewport"/],
  ['single inline script', /<script>[\s\S]*<\/script>/],
  ['generate button', /id="gen"/],
  ['copy button', /id="copy"/],
  ['download button', /id="dl"/],
  ['output pre', /id="pre"/],
];

for (const [name, re] of need) {
  (re.test(html) ? ok : fail).push(name);
}

// Every id referenced by getElementById must exist in the markup.
const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
const refs = new Set([...html.matchAll(/getElementById\('([^']+)'\)/g)].map(m => m[1]));
const missing = [...refs].filter(r => !ids.has(r));
if (missing.length) fail.push('missing ids: ' + missing.join(', '));

// Prompt template must not leak undefined placeholders.
const script = html.split('<script>')[1].split('</script>')[0];
if (/\[object Object\]/.test(script)) fail.push('template leaks [object Object]');

// No external runtime dependencies beyond the font stylesheet.
const externals = [...html.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/g)].map(m => m[1]);
const bad = externals.filter(u => !u.includes('vazirmatn'));
if (bad.length) fail.push('unexpected external deps: ' + bad.join(', '));

console.log(`checks passed: ${ok.length}`);
if (fail.length) {
  console.error('FAILED:\n - ' + fail.join('\n - '));
  process.exit(1);
}
console.log('OK — index.html is structurally sound.');
