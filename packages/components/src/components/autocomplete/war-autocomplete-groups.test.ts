import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it } from 'vitest';
import { WarAutocomplete } from './war-autocomplete.js';

type R = { n: string; g: string | null };
const data: R[] = [
  { n: 'a1', g: 'A' },
  { n: 'a2', g: 'A' },
  { n: 'a3', g: 'A' },
  { n: 'b1', g: 'B' },
  { n: 'x', g: null },
];
async function create(
  setup: (el: WarAutocomplete) => void = () => undefined,
): Promise<WarAutocomplete> {
  const el = new WarAutocomplete();
  el.options = data;
  el.textField = 'n';
  el.groupBy = 'g';
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  el.show();
  await el.updateComplete;
  return el;
}
const labels = (el: WarAutocomplete) =>
  [...el.shadowRoot!.querySelectorAll('[part=group-label]')].map((x) =>
    x.textContent.replace(/\s+/g, ' ').trim(),
  );
const opts = (el: WarAutocomplete) =>
  [...el.shadowRoot!.querySelectorAll('[role=option]')].map((x) =>
    x.textContent.trim(),
  );
afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('A06 groups', () => {
  it('F05 groupOrder (array and comparator) and F07 fallback group', async () => {
    const el = await create((e) => {
      e.groupOrder = ['B', 'A'];
      e.fallbackGroupLabel = 'Misc';
    });
    expect(labels(el)).toEqual(['B', 'A', 'Misc']);
    el.groupOrder = (a, b) => a.localeCompare(b);
    await el.updateComplete;
    expect(labels(el).slice(0, 2)).toEqual(['A', 'B']);
  });
  it('F07 hideFallbackGroup drops ungrouped items', async () => {
    const el = await create((e) => {
      e.hideFallbackGroup = true;
    });
    expect(opts(el)).not.toContain('x');
  });
  it('F06 groupItemSort sorts inside groups', async () => {
    const el = await create((e) => {
      e.groupItemSort = (a, b) => b.label.localeCompare(a.label);
    });
    expect(opts(el).slice(0, 3)).toEqual(['a3', 'a2', 'a1']);
  });
  it('F02/F03 header template and counts', async () => {
    const el = await create((e) => {
      e.showGroupCount = true;
      e.groupHeaderTemplate = (g) => `<${g.label}>`;
    });
    expect(labels(el)[0]).toBe('<A> 3');
  });
  it('F09 collapse, expand, toggle with events', async () => {
    const el = await create((e) => {
      e.collapsibleGroups = true;
    });
    const seen: unknown[] = [];
    el.addEventListener('war-group-toggle', (e) =>
      seen.push((e as CustomEvent).detail),
    );
    el.collapseGroup('A');
    await el.updateComplete;
    expect(opts(el)).toEqual(['b1', 'x']);
    el.toggleGroup('A');
    await el.updateComplete;
    expect(opts(el).length).toBe(5);
    expect(seen).toEqual([
      { key: 'A', collapsed: true },
      { key: 'A', collapsed: false },
    ]);
  });
  it('F10 initial collapse and persistence', async () => {
    const el = await create((e) => {
      e.collapsibleGroups = true;
      e.collapsedGroups = ['B'];
      e.persistGroupState = true;
      e.stateKey = 'k';
    });
    expect(opts(el)).not.toContain('b1');
    el.expandGroup('B');
    expect(JSON.parse(localStorage.getItem('k') ?? '[]')).toEqual([]);
    el.collapseGroup('A');
    expect(JSON.parse(localStorage.getItem('k') ?? '[]')).toContain('A');
    expect(el.getGroupState()).toContain('A');
  });
  it('F12 per-group limit with Show more', async () => {
    const el = await create((e) => {
      e.groupLimit = 2;
    });
    expect(opts(el).filter((t) => t.startsWith('a'))).toEqual(['a1', 'a2']);
    el.shadowRoot!.querySelector<HTMLElement>('[part=group-more]')!.click();
    await el.updateComplete;
    expect(opts(el).filter((t) => t.startsWith('a')).length).toBe(3);
  });
  it('F13 emptyGroupMode shows known groups without matches', async () => {
    const el = await create((e) => {
      e.knownGroups = ['A', 'B', 'C'];
      e.emptyGroupMode = 'show';
    });
    expect(labels(el)).toContain('C');
  });
});
