// @vitest-environment node
import { existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
const read = (path: string): string => readFileSync(join(ROOT, path), 'utf8');
const PACKAGES = readdirSync(join(ROOT, 'packages'));

/** Every shipped source file, without comment lines. */
const SOURCES = PACKAGES.flatMap((name) =>
  readdirSync(join(ROOT, 'packages', name, 'src'), {
    recursive: true,
    encoding: 'utf8',
  })
    .filter((file) => /\.tsx?$/.test(file) && !/\.test\.|__/.test(file))
    .map((file) => {
      const path = `packages/${name}/src/${file.replaceAll('\\', '/')}`;
      const code = read(path).replace(/^\s*(\*|\/\/|\/\*).*$/gm, '');
      return { path, code };
    }),
);

/**
 * The files that reach the network. Each one asks for an address or calls an
 * adapter the application gave. A new file here needs the same property.
 */
const NETWORK_FILES = [
  'components/src/calendar/events.ts',
  'components/src/components/audio-player/audio-player-peaks.ts',
  'components/src/components/audio-player/audio-player-source.ts',
  'components/src/components/audio-player/audio-player-transcript.ts',
  'components/src/components/bar-chart/bar-chart-export-assets.ts',
  'components/src/components/bar-chart/bar-chart-remote.ts',
  'components/src/components/document-viewer/viewer-loader-fetch.ts',
  'components/src/components/file-uploader/background.ts',
  'components/src/components/file-uploader/file-uploader-items.ts',
  'components/src/components/file-uploader/upload.ts',
  'components/src/components/image-comparer/image-comparer-read.ts',
  'components/src/components/image-viewer/features/metadata.ts',
  'components/src/components/markdown-editor/markdown-editor-export.ts',
  'core/src/grid/ai-network.ts',
  'core/src/grid/java-provider-adapter.ts',
  'core/src/listbox/adapter.ts',
  'core/src/grid/state-server-adapter.ts',
].map((file) => `packages/${file}`);

const NETWORK =
  /(?<![.\w]|async |private |function )fetch\((?!host\b|rowId\b|start\b|block\b)|new XMLHttpRequest|sendBeacon\(|new WebSocket|new EventSource|new RTCPeerConnection/;

/** The licences a dependency of a package may have next to Apache-2.0. */
const COMPATIBLE = /^\(?(Apache-2\.0|MIT|BSD-2-Clause|BSD-3-Clause|ISC|0BSD|BlueOak-1\.0\.0)/;

/** The folder of an installed dependency, looked up as Node does. */
function getDependencyFolder(from: string, name: string): string | undefined {
  for (let folder = from; folder !== dirname(folder); folder = dirname(folder)) {
    const found = join(folder, 'node_modules', name);
    if (existsSync(join(found, 'package.json'))) return realpathSync(found);
  }
  return undefined;
}

describe('what the packages promise', () => {
  it('reaches the network only from the listed files', () => {
    const found = SOURCES.filter((file) => NETWORK.test(file.code)).map(
      (file) => file.path,
    );
    expect(found.sort()).toEqual([...NETWORK_FILES].sort());
  });

  it('carries LICENSE and NOTICE in every package', () => {
    for (const name of PACKAGES) {
      expect(read(`packages/${name}/NOTICE`), name).toBe(read('NOTICE'));
      expect(read(`packages/${name}/LICENSE`), name).toContain('Apache');
      const manifest = JSON.parse(read(`packages/${name}/package.json`)) as {
        files?: string[];
      };
      // Without `files`, npm packs the whole folder.
      if (manifest.files) expect(manifest.files, name).toContain('NOTICE');
    }
  });

  it('depends only on compatible licences', () => {
    const seen = new Map<string, string>();
    const visit = (folder: string): void => {
      const manifest = JSON.parse(
        readFileSync(join(folder, 'package.json'), 'utf8'),
      ) as { dependencies?: Record<string, string> };
      for (const [name, range] of Object.entries(manifest.dependencies ?? {})) {
        if (range.startsWith('workspace:') || seen.has(name)) continue;
        const found = getDependencyFolder(folder, name);
        expect(found, `${name} is installed`).toBeDefined();
        const own = JSON.parse(
          readFileSync(join(found!, 'package.json'), 'utf8'),
        ) as { license?: string };
        seen.set(name, own.license ?? 'none');
        visit(found!);
      }
    };
    for (const name of PACKAGES) visit(join(ROOT, 'packages', name));
    expect(seen.size).toBeGreaterThan(3);
    expect([...seen].filter(([, licence]) => !COMPATIBLE.test(licence))).toEqual(
      [],
    );
  });

  it('has no licence key and no telemetry to turn on', () => {
    const offered = SOURCES.filter(
      (file) =>
        /\b(setLicen[sc]eKey|licen[sc]eKey\??:\s*string)|telemetry\??:\s*(boolean|true)\b/i.test(
          file.code,
        ) && !file.path.endsWith('tree-migrate.ts'),
    ).map((file) => file.path);
    expect(offered).toEqual([]);
  });
});
