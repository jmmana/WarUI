import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain ESM script without types
import { shardOf, shell } from '../../scripts/shell-dist.mjs';

const page = (id: string) => `<!doctype html><title>${id}</title><article data-feature-id="${id}">${id}</article>`;

describe('shell-dist', () => {
  it('packs feature pages into shards and keeps other pages', () => {
    const dist = mkdtempSync(join(tmpdir(), 'shell-'));
    for (const key of ['WarGrid-001-0001', 'WarGrid-001-0002', 'WarGrid-001-0003']) {
      mkdirSync(join(dist, 'components', 'grid', key), { recursive: true });
      writeFileSync(join(dist, 'components', 'grid', key, 'index.html'), page(key));
    }
    mkdirSync(join(dist, 'components', 'grid', 'overview'), { recursive: true });
    writeFileSync(join(dist, 'components', 'grid', 'overview', 'index.html'), '<p>no feature</p>');
    writeFileSync(join(dist, 'components', 'grid', 'index.html'), '<p>index</p>');

    expect(shell(dist)).toEqual({ packed: 3 });
    expect(existsSync(join(dist, 'components', 'grid', 'WarGrid-001-0002'))).toBe(false);
    expect(existsSync(join(dist, 'components', 'grid', 'overview', 'index.html'))).toBe(true);

    const manifest = JSON.parse(readFileSync(join(dist, 'shards', 'manifest.json'), 'utf8')) as Record<string, number>;
    const key = 'WarGrid-001-0002';
    const shard = JSON.parse(readFileSync(join(dist, 'shards', 'grid', `${shardOf(key, manifest.grid)}.json`), 'utf8'));
    expect(shard[key]).toBe(page(key));
    expect(readFileSync(join(dist, 'shell', 'index.html'), 'utf8')).toContain('/shards/manifest.json');
    expect(readFileSync(join(dist, '_redirects'), 'utf8')).toContain('/components/:component/:feature /shell/ 200');
  });
});
