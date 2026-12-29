import { describe, expect, it } from 'vitest';
import * as api from './forwarded-methods.js';
import { applyForwarding } from './forwarding.js';
import { WarPropertyGrid } from './war-property-grid.js';

interface FsLike {
  readFileSync(path: URL, encoding: 'utf8'): string;
}
const fsSpecifier = 'node:fs';
const fs = (await import(/* @vite-ignore */ fsSpecifier)) as FsLike;

/** The method names that `pattern` finds in the files of this folder. */
const findNames = (pattern: RegExp, ...files: string[]): string[] => [
  ...new Set(
    files.flatMap((file) => {
      const url = new URL(file, import.meta.url);
      const source = fs.readFileSync(url, 'utf8');
      return [...source.matchAll(pattern)].map((match) => match[1]!);
    }),
  ),
];

const target = {};
applyForwarding(target);
const names = Object.getOwnPropertyNames(target);

/** The four places a forwarded method is written in. */
const places = {
  'an `abstract` line in property-grid-api.ts, history-api.ts or sort-api.ts':
    findNames(
      /^ {2}abstract (?!createContext)(\w+)\(/gm,
      './property-grid-api.ts',
      './history-api.ts',
      './sort-api.ts',
      './source-api.ts',
      './guard-api.ts',
      './description-api.ts',
    ),
  'a signature in the interface of forwarded-api.ts': findNames(
    /^ {2}(\w+)\(/gm,
    './forwarded-api.ts',
  ),
  'its name in a list of forwarding.ts': names,
  'a function exported by forwarded-methods.ts': Object.keys(api),
};

describe('forwarded methods of war-property-grid', () => {
  it('each is written in all four places', () => {
    const all = new Set(Object.values(places).flat());
    const missing = [...all].flatMap((name) =>
      Object.entries(places)
        .filter(([, found]) => !found.includes(name))
        .map(([place]) => `${name}: missing ${place}`),
    );
    expect(missing).toEqual([]);
  });

  it('are on the prototype before the grid code', () => {
    const grid = new WarPropertyGrid();
    for (const name of names) {
      expect(typeof Reflect.get(grid, name), name).toBe('function');
      expect(Object.hasOwn(grid, name), name).toBe(false);
    }
  });

  it('answer as before when called early', () => {
    const grid = new WarPropertyGrid();
    expect(grid.getSortMode()).toBe('declaration');
    expect(grid.getHistoryLength()).toBe(0);
    expect(grid.getHistory()).toEqual([]);
    expect(grid.getDirtyPaths()).toEqual([]);
    expect(grid.getDirtyPaths()).not.toBe(grid.getDirtyPaths());
    expect(grid.getDiff()).toBeUndefined();
    expect(grid.getProperty('a')).toBeUndefined();
    expect(grid.isInTransaction()).toBe(false);
  });

  it('can be overridden by a subclass that calls super', () => {
    class Logged extends WarPropertyGrid {
      override getHistoryLength(): number {
        return super.getHistoryLength() + 1;
      }
    }
    customElements.define('war-test-logged-grid', Logged);
    expect(new Logged().getHistoryLength()).toBe(1);
  });
});
