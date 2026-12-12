/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import { WarMasonry } from '@warlockcode/warui';
import reactSource from './generated/WarMasonry.tsx?raw';
import vueSource from '../../vue/src/generated/WarMasonry.ts?raw';
import angularSource from '../../angular/src/generated/WarMasonry.ts?raw';
import reactHelper from './use-masonry.ts?raw';
import vueHelper from '../../vue/src/use-masonry.ts?raw';
import angularHelper from '../../angular/src/war-masonry-item.directive.ts?raw';
import blazorSource from '../../../dotnet/src/WarUI.Blazor/Generated/WarMasonry.razor.cs?raw';

const wrappers = {
  react: reactSource,
  vue: vueSource,
  angular: angularSource,
  blazor: blazorSource,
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
    for (const [file, text] of [
      ['packages/react/src/use-masonry.ts', reactHelper],
      ['packages/vue/src/use-masonry.ts', vueHelper],
      ['packages/angular/src/war-masonry-item.directive.ts', angularHelper],
    ] as const)
      expect(text, file).not.toMatch(
        /getBoundingClientRect|offsetHeight|ResizeObserver|\bpack\(/,
      );
  });
});
