import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getWarGridClass } from '@warlockcode/warui-core';

/**
 * The framework wrappers are generated from the declarations of
 * `war-grid.ts` (the Angular `war-grid-angular` is hand-written). A property or
 * event added to the core element must reach all of them.
 */
const root = join(import.meta.dirname, '../../..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

const prototype = getWarGridClass().prototype as object;
const properties = Object.entries(Object.getOwnPropertyDescriptors(prototype))
  .filter(
    ([, descriptor]) => 'set' in descriptor && descriptor.set !== undefined,
  )
  .map(([name]) => name);

const gridDirectory = join(root, 'packages/core/src/grid');
const events = [
  ...new Set(
    readdirSync(gridDirectory)
      .filter((file) => /^element.*(?<!test)\.ts$/.test(file))
      .flatMap((file) => [
        ...readFileSync(join(gridDirectory, file), 'utf8').matchAll(
          /\bemit\(\s*'(war-[a-z-]+)'/g,
        ),
      ])
      .map((match) => match[1] ?? ''),
  ),
];

const pascal = (name: string) =>
  name.replace(/(?:^|-)([a-z])/g, (_all, letter: string) =>
    letter.toUpperCase(),
  );

const wrappers = {
  react: read('packages/react/src/generated/WarGrid.tsx'),
  vue: read('packages/vue/src/generated/WarGrid.ts'),
  angular: read('packages/angular/src/generated/WarGrid.ts'),
  angularComponent: read('packages/angular/src/war-grid.ts'),
  blazor: read('dotnet/src/WarUI.Blazor/Generated/WarGrid.razor.cs'),
};

const forwards: Record<keyof typeof wrappers, (name: string) => RegExp> = {
  react: (name) => new RegExp(`syncProp\\(\\s*node,\\s*'${name}',`),
  vue: (name) =>
    new RegExp(`syncProp\\(\\s*node,\\s*'${name}',\\s*props\\.${name}\\b`),
  angular: (name) => new RegExp(`readonly ${name} = input`),
  // `config`, `theme`, `rowHeight` and `selectionMode` merge with the defaults.
  angularComponent: (name) => new RegExp(`element\\.${name} =|e\\.${name} =`),
  blazor: (name) => new RegExp(` ${pascal(name)} \\{ get; set; \\}`),
};

describe('framework wrappers of <war-grid>', () => {
  it('finds the element surface', () => {
    expect(properties).toContain('rowData');
    expect(events).toContain('war-cell-click');
  });

  it.each(Object.keys(wrappers) as (keyof typeof wrappers)[])(
    '%s forwards every property',
    (wrapper) => {
      expect(
        properties.filter(
          (name) => !forwards[wrapper](name).test(wrappers[wrapper]),
        ),
      ).toEqual([]);
    },
  );

  it.each(Object.keys(wrappers) as (keyof typeof wrappers)[])(
    '%s forwards every event',
    (wrapper) => {
      expect(
        events.filter(
          (event) =>
            !wrappers[wrapper].includes(event) &&
            !wrappers[wrapper].includes(`On${pascal(event.slice(4))}`),
        ),
      ).toEqual([]);
    },
  );
});
