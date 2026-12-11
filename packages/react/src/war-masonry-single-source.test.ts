import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { WarMasonry } from '@warlockcode/warui';

const read = (path: string) => readFileSync(`${process.cwd()}/${path}`, 'utf8');
const wrappers = {
  react: read('packages/react/src/generated/WarMasonry.tsx'),
  vue: read('packages/vue/src/generated/WarMasonry.ts'),
  angular: read('packages/angular/src/generated/WarMasonry.ts'),
  blazor: read('dotnet/src/WarUI.Blazor/Generated/WarMasonry.razor.cs'),
};
const pascal = (name: string) => name[0]!.toUpperCase() + name.slice(1);

describe('MSNRY-A08-F05 the web component is the single source of truth', () => {
  const props = Object.keys(
    (WarMasonry as unknown as { properties: Record<string, unknown> })
      .properties,
  );

  it('the element has public properties to mirror', () => {
    expect(props.length).toBeGreaterThan(60);
  });

  it.each(['react', 'vue', 'angular'] as const)(
    'every element property is forwarded by the %s wrapper',
    (name) => {
      const missing = props.filter(
        (p) => !new RegExp(`\\b${p}\\b`).test(wrappers[name]),
      );
      expect(missing).toEqual([]);
    },
  );

  it('every element property is a parameter of the Blazor wrapper', () => {
    const missing = props.filter(
      (p) => !wrappers.blazor.includes(`${pascal(p)} { get; set; }`),
    );
    expect(missing).toEqual([]);
  });

  it.each(Object.keys(wrappers) as (keyof typeof wrappers)[])(
    'the %s wrapper does not re-implement packing or measurement',
    (name) => {
      const code = wrappers[name];
      expect(code).not.toMatch(
        /getBoundingClientRect|offsetHeight|offsetWidth|ResizeObserver|translate\(|\bpack\(|columnHeights|IntersectionObserver/,
      );
    },
  );

  it.each(['react', 'vue', 'angular'] as const)(
    'the %s wrapper renders the same custom element and listens to its events',
    (name) => {
      expect(wrappers[name]).toContain('war-masonry');
      for (const event of ['war-layout', 'war-items-change', 'war-reorder'])
        expect(wrappers[name]).toContain(event);
    },
  );

  it('the hand-written helpers only delegate to the element', () => {
    for (const file of [
      'packages/react/src/use-masonry.ts',
      'packages/vue/src/use-masonry.ts',
      'packages/angular/src/war-masonry-item.directive.ts',
    ])
      expect(read(file), file).not.toMatch(
        /getBoundingClientRect|offsetHeight|ResizeObserver|\bpack\(/,
      );
  });
});
