import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import {
  REQUIRED_FILES,
  findAssetProblems,
  listImports,
} from './blazor-assets.mjs';
import { findManifestProblems } from './npm-tarballs.mjs';
import { findUnlistedFiles, toPattern } from './side-effects.mjs';
import { toPypiVersion } from './stores.mjs';

/** Creates a folder with the given files. */
function createFolder(files) {
  const dir = mkdtempSync(path.join(tmpdir(), 'package-checks-'));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(path.join(dir, name), text);
  }
  return dir;
}

const complete = {
  'warui-interop.js': "import './warui.mjs';import('./warui-locale-es.mjs')",
  'warui.mjs': 'import"./warui-dist.mjs"',
  'warui-dist.mjs':
    'customElements.define("war-chip",class extends HTMLElement{})',
  'warui-locale-es.mjs': 'x',
  'warui-licenses.md': 'x',
};

test('a complete Blazor folder has no problems', () => {
  assert.deepEqual(findAssetProblems(createFolder(complete), ['war-chip']), []);
});

test('an empty or absent Blazor folder reports every required file', () => {
  assert.equal(
    findAssetProblems(createFolder({})).length,
    REQUIRED_FILES.length,
  );
  assert.equal(
    findAssetProblems('/no/such/folder').length,
    REQUIRED_FILES.length,
  );
});

test('a missing chunk is reported', () => {
  const { 'warui-dist.mjs': _chunk, ...files } = complete;
  const problems = findAssetProblems(createFolder(files));
  assert.equal(problems.length, 1);
  assert.match(problems[0], /warui-dist\.mjs/);
});

test('an element that is only named, never defined, is reported', () => {
  const dir = createFolder({
    ...complete,
    'warui-dist.mjs': 'export const names = ["chat-menu", "war-chat-menu"]',
  });
  const problems = findAssetProblems(dir, ['war-chat-menu']);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /<war-chat-menu>/);
});

test('static, side-effect and dynamic imports are found', () => {
  const source =
    'import"./a.mjs";export*from\'./b.mjs\';import(`./c.mjs`);import "lit"';
  assert.deepEqual(listImports(source), ['./a.mjs', './b.mjs', './c.mjs']);
});

test('a manifest with a wrong version, a workspace range or a lost file is reported', () => {
  const manifest = {
    version: '1.0.0',
    dependencies: { a: 'workspace:*' },
    exports: { '.': { import: './dist/index.js' }, './c/*': './dist/c/*.js' },
  };
  assert.equal(
    findManifestProblems(manifest, ['dist/c/x.js'], '1.0.1').length,
    3,
  );
  const fixed = { ...manifest, dependencies: { a: '1.0.0' } };
  assert.deepEqual(
    findManifestProblems(fixed, ['dist/index.js', 'dist/c/x.js'], '1.0.0'),
    [],
  );
});

test('a registering file outside sideEffects is reported', () => {
  const dir = createFolder({
    'package.json': '{"sideEffects":["./dist/**/war-*.js"]}',
    'src/a/war-a.ts': "defineWarElement('a', A);",
    'src/a/parts.ts': "defineWarElement('b', B);",
    'src/a/pure.ts': 'export const a = 1;',
  });
  assert.deepEqual(findUnlistedFiles(dir), ['a/parts.ts']);
  assert.ok(toPattern('./dist/**/war-*.js').test('dist/war-a.js'));
});

test('prerelease versions take the PyPI form', () => {
  assert.equal(toPypiVersion('1.1.0-rc.1'), '1.1.0rc1');
  assert.equal(toPypiVersion('2.0.0'), '2.0.0');
});
