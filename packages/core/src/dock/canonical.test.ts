import { describe, expect, it } from 'vitest';
import {
  canonicalStringify,
  layoutHash,
  stringifyLayout,
} from './canonical.js';
import {
  DockLayoutError,
  type DockNode,
  type DockPane,
} from './document-area.js';
import { normalizeLayout, type DockLayout } from './layout.js';

function sample(): DockLayout {
  return {
    meta: { b: 1, a: 2 },
    root: {
      type: 'split',
      id: 'root',
      orientation: 'horizontal',
      sizes: [0.25, 0.75],
      children: [
        {
          type: 'tabs',
          id: 'left',
          panes: [{ id: 'explorer', kind: 'tool', title: 'Explorer' }],
          activePaneId: 'explorer',
        },
        {
          type: 'documentArea',
          id: 'center',
          panes: [
            { id: 'a', kind: 'document', title: 'A' },
            { id: 'b', kind: 'document', title: 'B' },
          ],
          activePaneId: 'a',
        },
      ],
    },
  };
}

function reverseKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(reverseKeys);
  if (typeof value === 'object' && value !== null) {
    const out: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value).reverse()) {
      out[key] = reverseKeys(child);
    }
    return out;
  }
  return value;
}

function rng(seed: number): () => number {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function randomLayout(seed: number): DockLayout {
  const next = rng(seed);
  const count = 2 + Math.floor(next() * 3);
  const children: DockNode[] = [];
  for (let i = 0; i < count; i++) {
    const panes: DockPane[] = [];
    const n = 1 + Math.floor(next() * 3);
    for (let j = 0; j < n; j++) {
      panes.push({
        id: `p${i}-${j}`,
        kind: next() < 0.5 ? 'tool' : 'document',
        title: `T${i}${j}`,
      });
    }
    children.push({
      type: 'tabs',
      id: `g${i}`,
      panes,
      activePaneId: panes[Math.floor(next() * n)]?.id ?? null,
      note: next(),
    });
  }
  return {
    root: {
      type: 'split',
      id: 'root',
      orientation: next() < 0.5 ? 'horizontal' : 'vertical',
      sizes: children.map(() => 0.3 + next() * 0.7),
      children,
    },
    meta: { z: 1, '10': 2, '2': 3 },
  };
}

describe('F23 canonical serialization', () => {
  it('produces a fixed golden byte string', () => {
    const layout: DockLayout = {
      name: 'x',
      root: {
        type: 'tabs',
        id: 't',
        panes: [{ id: 'p', kind: 'tool', title: 'P' }],
      },
    };
    expect(stringifyLayout(layout, { canonical: true })).toBe(
      '{"name":"x","root":{"activePaneId":"p","id":"t","panes":[{"id":"p","kind":"tool","title":"P"}],"type":"tabs"}}',
    );
  });

  it('is plain JSON.stringify unless canonical is requested', () => {
    const layout = sample();
    expect(stringifyLayout(layout)).toBe(JSON.stringify(layout));
    expect(stringifyLayout(layout, { indent: 2 })).toBe(
      JSON.stringify(layout, null, 2),
    );
  });

  it('sorts keys lexicographically and preserves array order', () => {
    const forward = stringifyLayout(sample(), { canonical: true });
    const reversed = stringifyLayout(reverseKeys(sample()) as DockLayout, {
      canonical: true,
    });
    expect(reversed).toBe(forward);
    expect(forward.indexOf('"meta"')).toBeLessThan(forward.indexOf('"root"'));
    expect(forward.indexOf('"id":"a"')).toBeLessThan(forward.indexOf('"id":"b"'));
    expect(canonicalStringify({ '10': 1, '2': 2, b: [3, 1, 2], a: 0 })).toBe(
      '{"10":1,"2":2,"a":0,"b":[3,1,2]}',
    );
  });

  it('keeps and sorts unknown properties', () => {
    const text = stringifyLayout(sample(), { canonical: true });
    expect(text).toContain('"meta":{"a":2,"b":1}');
  });

  it('rounds floating-point sizes consistently', () => {
    const layout: DockLayout = {
      root: {
        type: 'split',
        sizes: [0.1 + 0.2, 0.7],
        children: [{ type: 'tabs' }, { type: 'tabs' }],
      },
    };
    expect(stringifyLayout(layout, { canonical: true })).toContain(
      '"sizes":[0.3,0.7]',
    );
  });

  it('balances rounded sizes so they sum to 1', () => {
    const layout: DockLayout = {
      root: {
        type: 'split',
        children: [{ type: 'tabs' }, { type: 'tabs' }, { type: 'tabs' }],
      },
    };
    expect(
      stringifyLayout(layout, { canonical: true, sizePrecision: 2 }),
    ).toContain('"sizes":[0.33,0.33,0.34]');
  });

  it('writes negative zero as 0', () => {
    const layout = sample();
    layout.meta = { z: -0 };
    const text = stringifyLayout(layout, { canonical: true });
    expect(text).toContain('"z":0');
    expect(text).not.toContain('-0');
  });

  it('rejects non-finite numbers and invalid options', () => {
    const layout = sample();
    layout.meta = { x: Number.NaN };
    expect(() => stringifyLayout(layout, { canonical: true })).toThrow(
      DockLayoutError,
    );
    for (const sizePrecision of [1, 7, 2.5]) {
      expect(() =>
        stringifyLayout(sample(), { canonical: true, sizePrecision }),
      ).toThrow(DockLayoutError);
    }
    expect(() => stringifyLayout(sample(), { indent: -1 })).toThrow(
      DockLayoutError,
    );
  });

  it('is unchanged by a nudge and revert, while plain output may differ', () => {
    const make = (sizes: number[]): DockLayout => ({
      root: {
        type: 'split',
        id: 'r',
        sizes,
        children: [
          { type: 'tabs', id: 'x' },
          { type: 'tabs', id: 'y' },
        ],
      },
    });
    const a = make([0.5, 0.5]);
    const b = make([0.5 + 3e-7, 0.5 - 3e-7]);
    expect(stringifyLayout(a)).not.toBe(stringifyLayout(b));
    expect(stringifyLayout(a, { canonical: true })).toBe(
      stringifyLayout(b, { canonical: true }),
    );
    expect(layoutHash(a)).toBe(layoutHash(b));
    expect(layoutHash(a, { canonical: false })).not.toBe(
      layoutHash(b, { canonical: false }),
    );
  });

  it('omitDefaults shortens the output and loads back equivalently', () => {
    const full = stringifyLayout(sample(), { canonical: true });
    const short = stringifyLayout(sample(), {
      canonical: true,
      omitDefaults: true,
    });
    expect(short.length).toBeLessThan(full.length);
    expect(short).not.toContain('orientation');
    expect(short).not.toContain('activePaneId');
    const loaded = normalizeLayout(JSON.parse(short) as DockLayout).layout;
    expect(stringifyLayout(loaded, { canonical: true })).toBe(full);
  });

  it('omits equal split sizes', () => {
    const layout: DockLayout = {
      root: {
        type: 'split',
        sizes: [1 / 3, 1 / 3, 1 / 3],
        children: [{ type: 'tabs' }, { type: 'tabs' }, { type: 'tabs' }],
      },
    };
    const text = stringifyLayout(layout, { canonical: true, omitDefaults: true });
    expect(text).not.toContain('sizes');
  });

  it('keeps a non-default active pane when omitting defaults', () => {
    const layout = sample();
    const center = layout.root.children?.[1];
    if (center) center.activePaneId = 'b';
    const text = stringifyLayout(layout, { canonical: true, omitDefaults: true });
    expect(text).toContain('"activePaneId":"b"');
  });

  it('indents canonical output when asked to', () => {
    const text = stringifyLayout(sample(), { canonical: true, indent: 2 });
    expect(text.startsWith('{\n  "meta": {\n    "a": 2,')).toBe(true);
    expect(JSON.parse(text)).toEqual(
      JSON.parse(stringifyLayout(sample(), { canonical: true })),
    );
  });

  it('layoutHash is stable, well formed and sensitive to content', () => {
    const hash = layoutHash(sample());
    expect(hash).toMatch(/^[0-9a-f]{14}$/);
    expect(layoutHash(sample())).toBe(hash);
    expect(layoutHash(reverseKeys(sample()) as DockLayout)).toBe(hash);
    const changed = sample();
    const title = changed.root.children?.[0]?.panes?.[0];
    if (title) title.title = 'Other';
    expect(layoutHash(changed)).not.toBe(hash);
  });

  it('property: equal layouts serialize to equal strings', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const layout = randomLayout(seed);
      const shuffled = reverseKeys(JSON.parse(JSON.stringify(layout))) as DockLayout;
      for (const omitDefaults of [false, true]) {
        const options = { canonical: true, omitDefaults } as const;
        expect(stringifyLayout(shuffled, options)).toBe(
          stringifyLayout(layout, options),
        );
        expect(layoutHash(shuffled, options)).toBe(layoutHash(layout, options));
      }
    }
  });

  it('property: canonical output is idempotent through load', () => {
    for (let seed = 1; seed <= 40; seed++) {
      for (const omitDefaults of [false, true]) {
        const options = { canonical: true, omitDefaults, sizePrecision: 3 } as const;
        const first = stringifyLayout(randomLayout(seed), options);
        const second = stringifyLayout(JSON.parse(first) as DockLayout, options);
        expect(second).toBe(first);
      }
    }
  });
});