import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

test('new rejects invalid paths, languages and arguments before invoking Hugo', () => {
  for (const args of [[], ['essay', '../escape'], ['essay', 'valid', 'fr'], ['unknown', 'valid'], ['essay', 'valid', 'en', 'extra']]) {
    const result = spawnSync(process.execPath, ['scripts/site.mjs', 'new', ...args], { encoding: 'utf8' });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Usage:/);
  }
});

test('new never overwrites existing content', () => {
  const file = 'content/ru/posts/why-hugo.md';
  const before = readFileSync(file, 'utf8');
  const result = spawnSync(process.execPath, ['scripts/site.mjs', 'new', 'essay', 'why-hugo'], { encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Already exists:/);
  assert.equal(readFileSync(file, 'utf8'), before);
});
