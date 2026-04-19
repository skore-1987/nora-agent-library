import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildIndex } from './build-library-index.js';

test('build index from preset folder', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lib-'));
  mkdirSync(join(dir, 'presets', 'guenter'), { recursive: true });
  writeFileSync(join(dir, 'presets', 'guenter', 'meta.json'), JSON.stringify({
    id: 'guenter', name: 'Günter', rolle: 'Ing.', beschreibung: 'x',
    version: '1.0.0', tags: ['t']
  }));
  writeFileSync(join(dir, 'presets', 'guenter', 'persona.md'), '# x');
  writeFileSync(join(dir, 'presets', 'guenter', 'skills.md'), '# x');
  writeFileSync(join(dir, 'presets', 'guenter', 'kontext.md'), '# x');

  const index = buildIndex(dir);

  assert.equal(index.presets.length, 1);
  assert.equal(index.presets[0].id, 'guenter');
  assert.equal(index.presets[0].path, 'presets/guenter/');
  assert.equal(index.presets[0].has_avatar, false);
});

test('skip preset with missing meta.json', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lib-'));
  mkdirSync(join(dir, 'presets', 'broken'), { recursive: true });
  writeFileSync(join(dir, 'presets', 'broken', 'persona.md'), '# x');
  const index = buildIndex(dir);
  assert.equal(index.presets.length, 0);
});

test('skip preset with missing required md', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lib-'));
  mkdirSync(join(dir, 'presets', 'incomplete'), { recursive: true });
  writeFileSync(join(dir, 'presets', 'incomplete', 'meta.json'), JSON.stringify({
    id: 'incomplete', name: 'X', rolle: 'X', beschreibung: 'X',
    version: '1.0.0', tags: []
  }));
  writeFileSync(join(dir, 'presets', 'incomplete', 'persona.md'), '# x');
  const index = buildIndex(dir);
  assert.equal(index.presets.length, 0);
});

test('detect avatar.png', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lib-'));
  mkdirSync(join(dir, 'presets', 'guenter'), { recursive: true });
  writeFileSync(join(dir, 'presets', 'guenter', 'meta.json'), JSON.stringify({
    id: 'guenter', name: 'G', rolle: 'I', beschreibung: 'x',
    version: '1.0.0', tags: []
  }));
  writeFileSync(join(dir, 'presets', 'guenter', 'persona.md'), '# x');
  writeFileSync(join(dir, 'presets', 'guenter', 'skills.md'), '# x');
  writeFileSync(join(dir, 'presets', 'guenter', 'kontext.md'), '# x');
  writeFileSync(join(dir, 'presets', 'guenter', 'avatar.png'), 'fake-png');
  const index = buildIndex(dir);
  assert.equal(index.presets[0].has_avatar, true);
});

test('skip preset where meta.id does not match folder name', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lib-'));
  mkdirSync(join(dir, 'presets', 'guenter'), { recursive: true });
  writeFileSync(join(dir, 'presets', 'guenter', 'meta.json'), JSON.stringify({
    id: 'gunther', name: 'G', rolle: 'I', beschreibung: 'x',
    version: '1.0.0', tags: []
  }));
  writeFileSync(join(dir, 'presets', 'guenter', 'persona.md'), '# x');
  writeFileSync(join(dir, 'presets', 'guenter', 'skills.md'), '# x');
  writeFileSync(join(dir, 'presets', 'guenter', 'kontext.md'), '# x');
  const index = buildIndex(dir);
  assert.equal(index.presets.length, 0);
});

test('skip preset with invalid meta.json', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lib-'));
  mkdirSync(join(dir, 'presets', 'broken'), { recursive: true });
  writeFileSync(join(dir, 'presets', 'broken', 'meta.json'), '{not json');
  writeFileSync(join(dir, 'presets', 'broken', 'persona.md'), '# x');
  writeFileSync(join(dir, 'presets', 'broken', 'skills.md'), '# x');
  writeFileSync(join(dir, 'presets', 'broken', 'kontext.md'), '# x');
  const index = buildIndex(dir);
  assert.equal(index.presets.length, 0);
});
