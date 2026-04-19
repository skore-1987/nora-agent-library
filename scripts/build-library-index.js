import { readdirSync, statSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const REQUIRED_MD = ['persona.md', 'skills.md', 'kontext.md'];

export function buildIndex(repoDir) {
  const presetsDir = join(repoDir, 'presets');
  const presets = [];

  if (!existsSync(presetsDir)) {
    return { version: new Date().toISOString().slice(0, 10), presets: [] };
  }

  for (const entry of readdirSync(presetsDir)) {
    const presetDir = join(presetsDir, entry);
    if (!statSync(presetDir).isDirectory()) continue;

    const metaPath = join(presetDir, 'meta.json');
    if (!existsSync(metaPath)) {
      console.warn(`skip ${entry}: meta.json missing`);
      continue;
    }

    const missingMd = REQUIRED_MD.filter(f => !existsSync(join(presetDir, f)));
    if (missingMd.length > 0) {
      console.warn(`skip ${entry}: missing ${missingMd.join(', ')}`);
      continue;
    }

    let meta;
    try {
      meta = JSON.parse(readFileSync(metaPath, 'utf8'));
    } catch (e) {
      console.warn(`skip ${entry}: invalid meta.json — ${e.message}`);
      continue;
    }

    if (meta.id !== entry) {
      console.warn(`skip ${entry}: meta.id "${meta.id}" doesn't match folder name`);
      continue;
    }

    presets.push({
      id: meta.id,
      name: meta.name,
      rolle: meta.rolle,
      beschreibung: meta.beschreibung,
      version: meta.version,
      tags: meta.tags || [],
      path: `presets/${entry}/`,
      has_avatar: existsSync(join(presetDir, 'avatar.png')),
    });
  }

  return { version: new Date().toISOString().slice(0, 10), presets };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const repoDir = process.cwd();
  const index = buildIndex(repoDir);
  writeFileSync(join(repoDir, 'library.json'), JSON.stringify(index, null, 2));
  console.log(`library.json regeneriert: ${index.presets.length} Presets`);
}
