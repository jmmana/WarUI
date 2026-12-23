// @vitest-environment node

import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const read = (path: string): string =>
  readFileSync(new URL(path, import.meta.url), 'utf8');
interface Pkg {
  name: string;
  sideEffects: boolean | string[];
  exports: Record<string, unknown>;
  peerDependencies?: Record<string, string>;
  dependencies?: Record<string, string>;
}
const pkg = (name: string): Pkg =>
  JSON.parse(read(`../../${name}/package.json`)) as Pkg;

const wrappers = {
  react: ['./generated/WarCard.tsx', './generated/WarCardGroup.tsx'],
  vue: [
    '../../vue/src/generated/WarCard.ts',
    '../../vue/src/generated/WarCardGroup.ts',
  ],
  angular: [
    '../../angular/src/generated/WarCard.ts',
    '../../angular/src/generated/WarCardGroup.ts',
  ],
};
const importsOf = (file: string): string[] =>
  [...read(file).matchAll(/from '([^']+)'/g)].map((m) => m[1]!);

test('CARD-A10-F12: each framework has its own package and entry point', () => {
  const names = ['react', 'angular', 'vue'].map((name) => pkg(name).name);
  expect(names).toEqual([
    '@warlockcode/warui-react',
    '@warlockcode/warui-angular',
    '@warlockcode/warui-vue',
  ]);
  const entries = {
    react: ['.', './icon-svg', './*'],
    angular: ['.', './validators'],
    vue: ['.'],
  };
  for (const [name, expected] of Object.entries(entries))
    expect(Object.keys(pkg(name).exports)).toEqual(expected);
});

test('CARD-A10-F12: a framework package asks only for its own framework and never bundles the others', () => {
  // Each package may also peer-depend on the shared core package, but never
  // on another framework.
  const frameworks = /^(react|react-dom|vue|@angular\/.*)$/;
  const peers = (name: string) =>
    Object.keys(pkg(name).peerDependencies ?? {}).filter((dep) =>
      frameworks.test(dep),
    );
  expect(peers('react')).toEqual(['react']);
  expect(peers('vue')).toEqual(['vue']);
  expect(peers('angular').sort()).toEqual([
    '@angular/common',
    '@angular/core',
    '@angular/forms',
  ]);
  // Every framework's wrappers share one helper of the core package.
  const helper = '@warlockcode/warui-core/sync-prop';
  // The Angular wrappers also share one file of their own package by exact
  // name; it may import nothing but Angular.
  const localHelper = '../war-form-validators.js';
  const helpers = { angular: [helper, localHelper] } as Record<string, string[]>;
  for (const module of importsOf('../../angular/src/war-form-validators.ts'))
    expect(module).toMatch(/^@angular\//);
  const own = { react: /^react$/, vue: /^vue$/, angular: /^@angular\// };
  for (const [framework, files] of Object.entries(wrappers))
    for (const file of files) {
      const modules = importsOf(file);
      expect(modules.length).toBeGreaterThan(0);
      const allowed = helpers[framework] ?? [helper];
      for (const module of modules.filter((name) => !allowed.includes(name)))
        expect(module).toMatch(own[framework as keyof typeof own]);
    }
});

test('CARD-A10-F12: the wrappers do not import the component code, so the core element is shared and not duplicated', () => {
  for (const files of Object.values(wrappers))
    for (const file of files) {
      // The only allowed import of the element package is the bare subpath
      // that registers the element; it stays external, so nothing is copied.
      const source = read(file.replace('../generated', './generated')).replace(
        /^import '@warlockcode\/warui\/components\/[\w/-]+';$/m,
        '',
      );
      expect(source).not.toMatch(
        /warui['/]|components\/src|\.\.\/\.\.\/components/,
      );
    }
});

test('CARD-A10-F12: framework packages are side-effect free and the element package lists its side effects per component', () => {
  for (const name of ['react', 'angular', 'vue'])
    expect(pkg(name).sideEffects).toBe(false);
  const components = pkg('components');
  expect(components.exports['./components/*']).toEqual({
    types: './dist/components/*.d.ts',
    import: './dist/components/*.js',
  });
  expect(components.sideEffects).toContain('./dist/components/**/war-*.js');
});

test('CARD-A10-F12: the card has its own export module, so importing it does not pull other components', () => {
  const exportsFile = read('../../components/src/components/card/exports.ts');
  const targets = [...exportsFile.matchAll(/from '([^']+)'/g)].map(
    (m) => m[1]!,
  );
  expect(targets.length).toBeGreaterThan(0);
  for (const target of targets) expect(target.startsWith('./')).toBe(true);
});
