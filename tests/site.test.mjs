import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { randomUUID } from 'node:crypto';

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

test('new creates empty media folders and prints language-specific Markdown paths', () => {
  for (const [kind, lang, section, prefix] of [['essay', 'ru', 'posts', ''], ['project', 'en', 'portfolio', 'en/']]) {
    const slug = `media-test-${randomUUID()}`;
    const content = `content/${lang}/${section}/${slug}.md`;
    const images = `${prefix}images/${section}/${slug}`;
    const paths = [`static/${images}`, `static/${prefix}media/${section}/${slug}`];
    try {
      const result = spawnSync(process.execPath, ['scripts/site.mjs', 'new', kind, slug, lang], { encoding: 'utf8' });
      assert.equal(result.status, 0, result.stderr);
      assert.ok(existsSync(content));
      for (const path of paths) assert.deepEqual(readdirSync(path), []);
      assert.ok(result.stdout.includes(`![Photo description](/${images}/photo.jpg)`));
    } finally {
      rmSync(content, { force: true });
      for (const path of paths) rmSync(path, { recursive: true, force: true });
    }
  }
});
