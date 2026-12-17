import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

if (existsSync('/input')) {
  console.error('Stdin tests require /input to be absent.');
  process.exit(1);
}

const cases = [
  [
    'official sample',
    'user=alice@example.com token=sk_1234567890abcdef card=4532-1111-2222-3333 ok=200\n',
    'user=[EMAIL] token=[KEY] card=[CARD] ok=200\n',
  ],
  ['empty input', '', ''],
  ['unchanged text', 'ordinary text  \nsecond line  ', 'ordinary text  \nsecond line  '],
  [
    'pk and mfk tokens',
    'pk_123456789012 mfk_abcdefghijkl',
    '[KEY] [KEY]',
  ],
  ['short token', 'sk_123', 'sk_123'],
  ['card with spaces', '4532 1111 2222 3333', '[CARD]'],
  ['card without separators', '4532111122223333', '[CARD]'],
  ['15 digits', '453211112222333', '453211112222333'],
  [
    'multiple lines',
    'a@example.com sk_123456789012\nb@example.org pk_abcdefghijkl\n',
    '[EMAIL] [KEY]\n[EMAIL] [KEY]\n',
  ],
];

const entries = [
  fileURLToPath(new URL('./main.mjs', import.meta.url)),
  fileURLToPath(new URL('./main.ts', import.meta.url)),
];

function run(entry, input) {
  const result = spawnSync(process.execPath, [entry], {
    input,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, `${entry} exited with ${result.status}: ${result.stderr}`);
  return result.stdout;
}

let passed = 0;
let failed = 0;

for (const entry of entries) {
  for (const [name, input, expected] of cases) {
    try {
      assert.equal(run(entry, input), expected, `${entry}: ${name}`);
      passed++;
    } catch (error) {
      failed++;
      console.error(error);
    }
  }
}

const inputLines = [];
const expectedLines = [];
for (let i = 0; i < 200000; i++) {
  if (i % 1000 === 0) {
    inputLines.push(`line=${i} user=alice@example.com token=sk_1234567890abcdef card=4532-1111-2222-3333\n`);
    expectedLines.push(`line=${i} user=[EMAIL] token=[KEY] card=[CARD]\n`);
  } else {
    const line = `line=${i} level=info message=ordinary request completed\n`;
    inputLines.push(line);
    expectedLines.push(line);
  }
}
const largeInput = inputLines.join('');
const largeExpected = expectedLines.join('');

for (const entry of entries) {
  const start = performance.now();
  try {
    assert.equal(run(entry, largeInput), largeExpected, `${entry}: large generated case`);
    passed++;
  } catch (error) {
    failed++;
    console.error(error);
  }
  const elapsed = performance.now() - start;
  console.log(`${entry}: ${elapsed.toFixed(1)} ms`);
}

console.log(`Passed: ${passed}; failed: ${failed}`);
if (failed !== 0) process.exitCode = 1;
