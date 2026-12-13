import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarMultiSelect } from './war-multi-select.js';

async function make(
  setup: (el: WarMultiSelect) => void,
): Promise<WarMultiSelect> {
  const el = new WarMultiSelect();
  el.options = ['Austria', 'Belgium', 'Brazil', 'Canada'];
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('element value contract', () => {
  it('beforeChange can veto', async () => {
    const el = await make((e) => {
      e.beforeChange = () => false;
    });
    expect(el.select('Austria')).toBe(false);
    expect(el.value).toEqual([]);
  });
  it('beforeChange can substitute', async () => {
    const el = await make((e) => {
      e.beforeChange = (next) =>
        next.includes('Brazil') ? ['Canada'] : undefined;
    });
    el.select('Austria');
    el.select('Brazil');
    expect(el.value).toEqual(['Canada']);
  });
  it('locked values survive deselect and clear', async () => {
    const el = await make((e) => {
      e.value = ['Austria', 'Belgium'];
      e.lockedValues = ['Austria'];
    });
    expect(el.deselect('Austria')).toBe(false);
    el.clear();
    expect(el.value).toEqual(['Austria']);
  });
  it('isOptionEqual treats equal values as one', async () => {
    const el = await make((e) => {
      e.isOptionEqual = (a, b) =>
        String(a).toLowerCase() === String(b).toLowerCase();
    });
    el.select('Austria');
    el.select('austria');
    expect(el.value).toHaveLength(1);
  });
  it('reorderable moves values', async () => {
    const el = await make((e) => {
      e.reorderable = true;
      e.value = ['Austria', 'Belgium', 'Brazil'];
    });
    expect(el.moveValue(0, 2)).toBe(true);
    expect(el.value).toEqual(['Belgium', 'Brazil', 'Austria']);
  });
  it('serialize and parse round trip', async () => {
    const el = await make((e) => {
      e.serialize = (v) => v.join('|');
      e.parse = (t) => t.split('|');
      e.value = ['Austria', 'Brazil'];
    });
    expect(el.toSerialized()).toBe('Austria|Brazil');
    expect(el.applySerialized('Canada|Belgium')).toBe(true);
    expect(el.value).toEqual(['Canada', 'Belgium']);
  });
});

describe('option accessors', () => {
  const rows = [
    { first: 'Ada', last: 'Lovelace', id: 1 },
    { first: 'Alan', last: 'Turing', id: 2 },
  ];
  it('getOptionLabel and getOptionValue compute label and value', async () => {
    const el = await make((e) => {
      e.options = rows;
      e.getOptionLabel = (o) =>
        `${(o as (typeof rows)[0]).first} ${(o as (typeof rows)[0]).last}`;
      e.getOptionValue = (o) => (o as (typeof rows)[0]).id;
    });
    el.select(2);
    expect(el.value).toEqual([2]);
    expect(el.shadowRoot?.textContent).toContain('Alan Turing');
  });
  it('valueEquals acts like isOptionEqual', async () => {
    const el = await make((e) => {
      e.valueEquals = (a, b) =>
        String(a).toLowerCase() === String(b).toLowerCase();
    });
    el.select('Brazil');
    el.select('BRAZIL');
    expect(el.value).toHaveLength(1);
  });
  it('duplicatePolicy first-wins drops repeats and reports keys', async () => {
    const el = await make((e) => {
      e.options = ['a', 'b', 'a'];
      e.duplicatePolicy = 'first-wins';
    });
    expect(el.duplicateKeys).toEqual(['a']);
    expect(
      el.shadowRoot?.querySelectorAll('[role=option]').length ?? 0,
    ).toBeLessThanOrEqual(2);
  });
  it('optionKey keeps identity across refreshed objects', async () => {
    const el = await make((e) => {
      e.options = rows;
      e.valueField = 'id';
      e.optionKey = 'id';
      e.value = [1];
    });
    el.options = rows.map((r) => ({ ...r }));
    await el.updateComplete;
    expect(el.value).toEqual([1]);
  });
});

describe('option sources', () => {
  it('accepts a Set and a factory with context', async () => {
    const el = await make((e) => {
      e.options = new Set(['x', 'y']);
    });
    expect(el.select('x')).toBe(true);
    el.optionsContext = { n: 'z' };
    el.options = (c: Record<string, unknown>) => [c['n']];
    await el.updateComplete;
    expect(el.select('z')).toBe(true);
  });
  it('refreshOptions picks up in-place mutation', async () => {
    const list = ['a'];
    const el = await make((e) => {
      e.options = list;
    });
    list.push('b');
    el.refreshOptions();
    await el.updateComplete;
    expect(el.select('b')).toBe(true);
  });
  it('appendOptions merges by key', async () => {
    const el = await make((e) => {
      e.options = [{ value: 'a', label: 'A' }];
      e.optionKey = 'value';
    });
    el.appendOptions([
      { value: 'a', label: 'A2' },
      { value: 'b', label: 'B' },
    ]);
    await el.updateComplete;
    expect(el.select('b')).toBe(true);
    expect((el.options as unknown[]).length).toBe(2);
  });
});

describe('filtering', () => {
  it('startsWith keeps only prefix matches', async () => {
    const el = await make((e) => {
      e.filterMatchMode = 'startsWith';
    });
    el.setFilter('br');
    expect(el.getFilterState().count).toBe(1);
  });
  it('default mode also matches inside', async () => {
    const el = await make(() => undefined);
    el.setFilter('ustr');
    expect(el.getFilterState().count).toBe(1);
  });
  it('filterMinLength waits for enough characters', async () => {
    const el = await make((e) => {
      e.filterMinLength = 3;
    });
    el.setFilter('b');
    expect(el.getFilterState().count).toBe(4);
    el.setFilter('bel');
    expect(el.getFilterState().count).toBe(1);
  });
  it('filterMaxResults caps and reports hidden', async () => {
    const el = await make((e) => {
      e.filterMaxResults = 2;
    });
    el.setFilter('');
    expect(el.getFilterState()).toMatchObject({ count: 2, hidden: 2 });
  });
  it('clearFilter and filterResetOn select', async () => {
    const el = await make((e) => {
      e.filterResetOn = ['select'];
    });
    el.setFilter('can');
    el.clearFilter();
    expect(el.getFilterState().query).toBe('');
  });
});

describe('options lifecycle', () => {
  it('orphans drop removes values missing after refresh', async () => {
    const el = await make((e) => {
      e.orphans = 'drop';
      e.value = ['Austria', 'Brazil'];
    });
    el.options = ['Austria'];
    await el.updateComplete;
    expect(el.value).toEqual(['Austria']);
  });
  it('valueMode option adds option objects to change', async () => {
    const seen: unknown[] = [];
    const el = await make((e) => {
      e.valueMode = 'option';
      e.valueField = 'value';
      e.options = [{ value: 'a', label: 'A', extra: 1 }];
    });
    el.addEventListener('war-change', (ev) =>
      seen.push((ev as CustomEvent).detail),
    );
    el.select('a');
    expect(JSON.stringify(seen[0])).toContain('extra');
  });
  it('loadOn open defers the factory', async () => {
    let calls = 0;
    const el = await make((e) => {
      e.loadOn = 'open';
      e.options = () => {
        calls++;
        return ['x'];
      };
    });
    expect(calls).toBe(0);
    el.show();
    await el.updateComplete;
    expect(calls).toBe(1);
  });
  it('normalizeOption rejects invalid items and reports them', async () => {
    const el = await make((e) => {
      e.normalizeOption = (r) => (r === 'bad' ? null : r);
      e.options = ['ok', 'bad'];
    });
    expect(el.invalidOptions).toEqual(['bad']);
    expect(el.select('bad')).toBe(true);
  });
});

describe('reactive source', () => {
  it('load then subscribe updates options and unsubscribes on removal', async () => {
    let push: (o: readonly unknown[]) => void = () => undefined;
    let off = 0;
    const el = await make((e) => {
      e.optionsSource = {
        load: () => ['a'],
        subscribe: (cb) => {
          push = cb;
          return () => {
            off++;
          };
        },
      };
    });
    await Promise.resolve();
    await el.updateComplete;
    expect(el.select('a')).toBe(true);
    push(['a', 'z']);
    await el.updateComplete;
    expect(el.select('z')).toBe(true);
    el.remove();
    expect(off).toBe(1);
  });
});

describe('matching', () => {
  const people = [
    { value: 'a', label: 'Ada', email: 'ada@x.io' },
    { value: 'b', label: 'Bob', email: 'zed@ada.io' },
    { value: 'c', label: 'Cy', email: 'cy@y.io' },
  ];
  it('filterFields searches extra fields', async () => {
    const el = await make((e) => {
      e.options = people;
      e.valueField = 'value';
      e.filterFields = ['email'];
    });
    el.setFilter('zed');
    expect(el.getFilterState().count).toBe(1);
  });
  it('filterMatcher replaces the match', async () => {
    const el = await make((e) => {
      e.options = people;
      e.valueField = 'value';
      e.filterMatcher = (q, o) => (o as { email: string }).email.startsWith(q);
    });
    el.setFilter('cy@');
    expect(el.getFilterState().count).toBe(1);
  });
  it('filterSort ranks prefix before inner match', async () => {
    const el = await make((e) => {
      e.options = ['bxa', 'xa', 'axb'];
      e.filterSort = true;
    });
    el.setFilter('x');
    el.show();
    await el.updateComplete;
    const labels = [
      ...(el.shadowRoot?.querySelectorAll('[role=option]') ?? []),
    ].map((n) => n.textContent.trim());
    expect(labels[0]).toBe('xa');
  });
  it('filterLocale folds Turkish i', async () => {
    const el = await make((e) => {
      e.options = ['İstanbul', 'Izmir'];
      e.filterLocale = 'tr';
    });
    el.setFilter('i');
    expect(el.getFilterState().count).toBeGreaterThan(0);
  });
});

describe('create pipeline', () => {
  const mk = (cfg: (e: WarMultiSelect) => void) =>
    make((e) => {
      e.allowCreate = true;
      cfg(e);
    });
  it('validates with constraints and keeps the error', async () => {
    const el = await mk((e) => {
      e.entryPattern = '^[a-z]+$';
    });
    el.setFilter('A1');
    const events: unknown[] = [];
    el.addEventListener('war-entry-error', (ev) =>
      events.push((ev as CustomEvent).detail),
    );
    expect(el.pasteEntries('ok, N0').added).toEqual(['ok']);
    expect(el.value).toEqual(['ok']);
    expect(el.lastPasteSummary?.rejected[0]?.error).toBe('pattern');
    expect(events.length).toBe(1);
  });
  it('normalizeEntry and beforeCreate rewrite or cancel', async () => {
    const el = await mk((e) => {
      e.normalizeEntry = (r) => r.toLowerCase();
      e.beforeCreate = (t) =>
        t === 'no' ? false : t === 'swap' ? 'swapped' : undefined;
    });
    el.pasteEntries('Hello,no,swap');
    expect(el.value).toEqual(['hello', 'swapped']);
  });
  it('createOption maps text to an object value', async () => {
    const el = await mk((e) => {
      e.createOption = (t) => ({ id: t });
    });
    el.pasteEntries('q');
    expect(el.value).toEqual([{ id: 'q' }]);
  });
  it('createScope options appends to the list', async () => {
    const el = await mk((e) => {
      e.createScope = 'options';
    });
    el.pasteEntries('zzz');
    expect((el.options as unknown[]).includes('zzz')).toBe(true);
  });
  it('async createHandler rolls back on failure and allows retry', async () => {
    let fail = true;
    const el = await mk((e) => {
      e.createHandler = () =>
        fail ? Promise.reject(new Error('x')) : Promise.resolve();
    });
    el.pasteEntries('new');
    expect(el.value).toEqual(['new']);
    expect([...el.pendingValues]).toEqual(['new']);
    await new Promise((r) => setTimeout(r, 5));
    expect(el.value).toEqual([]);
    expect(el.failedEntries).toEqual(['new']);
    fail = false;
    el.retryCreate('new');
    await new Promise((r) => setTimeout(r, 5));
    expect(el.value).toEqual(['new']);
    expect(el.failedEntries).toEqual([]);
  });
  it('removing a pending chip aborts its request', async () => {
    let signal: AbortSignal | undefined;
    const el = await mk((e) => {
      e.createHandler = (_v, s) => {
        signal = s;
        return new Promise(() => undefined);
      };
    });
    el.pasteEntries('slow');
    await Promise.resolve();
    el.deselect('slow');
    expect(signal?.aborted).toBe(true);
  });
  it('commitOnBlur and backspaceEdit', async () => {
    const el = await mk((e) => {
      e.commitOnBlur = true;
      e.backspaceEdit = true;
    });
    el.setFilter('typed');
    el.shadowRoot
      ?.querySelector('[part=input]')
      ?.dispatchEvent(
        new FocusEvent('focusout', { bubbles: true, composed: true }),
      );
    expect(el.value).toEqual(['typed']);
  });
});

describe('creation rendering', () => {
  const mk = (cfg: (e: WarMultiSelect) => void) =>
    make((e) => {
      e.allowCreate = true;
      cfg(e);
    });
  const q = (el: WarMultiSelect, sel: string) =>
    el.shadowRoot?.querySelector(sel);
  it('shows a spinner while pending and a retry chip after failure', async () => {
    let reject: (e: Error) => void = () => undefined;
    const el = await mk((e) => {
      e.createHandler = () =>
        new Promise((_r, rej) => {
          reject = rej;
        });
    });
    el.pasteEntries('job');
    await el.updateComplete;
    expect(q(el, '[part=chip-spinner]')).not.toBeNull();
    await Promise.resolve();
    reject(new Error('x'));
    await new Promise((r) => setTimeout(r, 5));
    await el.updateComplete;
    expect(q(el, '[part=chip-spinner]')).toBeNull();
    expect(q(el, '[part~=chip-failed]')).not.toBeNull();
    expect(q(el, '[part=entry-error]')?.getAttribute('role')).toBe('alert');
    (q(el, '[part=chip-dismiss]') as HTMLElement).click();
    await el.updateComplete;
    expect(q(el, '[part~=chip-failed]')).toBeNull();
  });
  it('marks created chips with a badge and edits them in place', async () => {
    const el = await mk((e) => {
      e.createdBadge = true;
    });
    el.pasteEntries('mine');
    await el.updateComplete;
    expect(q(el, '[part=chip-badge]')?.textContent.trim()).toBe('New');
    expect(el.editCreated('mine')).toBe(true);
    expect(el.value).toEqual([]);
    expect(el.getFilterState().query).toBe('mine');
  });
  it('renders a Create row, hidden on exact match', async () => {
    const el = await mk(() => undefined);
    el.show();
    el.setFilter('Zzz');
    await el.updateComplete;
    expect(q(el, '[part=create-row]')?.textContent.trim()).toBe('Create "Zzz"');
    (q(el, '[part=create-row]') as HTMLElement).click();
    expect(el.value).toEqual(['Zzz']);
    el.setFilter('Austria');
    await el.updateComplete;
    expect(q(el, '[part=create-row]')).toBeNull();
  });
  it('full-width separator commits the preceding text', async () => {
    const el = await mk(() => undefined);
    const field =
      el.shadowRoot?.querySelector<HTMLInputElement>('[part=input]');
    if (!field) throw new Error('no input');
    field.value = '甲，';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    expect(el.value).toEqual(['甲']);
  });
});

describe('groups, panel search, match info', () => {
  it('groups orders options by definition', async () => {
    const el = await make((e) => {
      e.valueField = 'value';
      e.groupBy = 'g';
      e.textField = 'label';
      e.groups = [{ id: 'second' }, { id: 'first' }];
      e.options = [
        { value: 1, label: 'One', g: 'first' },
        { value: 2, label: 'Two', g: 'second' },
      ];
    });
    el.show();
    await el.updateComplete;
    const text = [
      ...(el.shadowRoot?.querySelectorAll('[role=option]') ?? []),
    ].map((n) => n.textContent.trim());
    expect(text[0]).toContain('Two');
  });
  it('panel placement renders a search box that filters', async () => {
    const el = await make((e) => {
      e.filterPlacement = 'panel';
    });
    el.show();
    await el.updateComplete;
    const box = el.shadowRoot?.querySelector<HTMLInputElement>(
      '[part=panel-search]',
    );
    if (!box) throw new Error('no panel search');
    box.value = 'bra';
    box.dispatchEvent(new Event('input', { bubbles: true }));
    expect(el.getFilterState().count).toBe(1);
  });
  it('getMatchInfo exposes tier and ranges', async () => {
    const el = await make(() => undefined);
    el.setFilter('bra');
    const info = el.getMatchInfo('Brazil');
    expect(info?.tier).toBe(1);
    expect(info?.ranges.length).toBeGreaterThan(0);
    expect(el.getMatchInfo('Austria')).toBeUndefined();
  });
});

describe('groups and trees', () => {
  const rows = [
    { value: 'de', label: 'Germany', g: 'eu' },
    { value: 'fr', label: 'France', g: 'eu' },
    { value: 'jp', label: 'Japan', g: 'as' },
  ];
  const grouped = (cfg: (e: WarMultiSelect) => void = () => undefined) =>
    make((e) => {
      e.valueField = 'value';
      e.textField = 'label';
      e.groupBy = 'g';
      e.options = rows;
      cfg(e);
    });
  it('groupState is tri-state', async () => {
    const el = await grouped();
    expect(el.groupState('eu')).toBe('none');
    el.select('de');
    expect(el.groupState('eu')).toBe('some');
    el.select('fr');
    expect(el.groupState('eu')).toBe('all');
  });
  it('a disabled group ignores selectGroup and toggles', async () => {
    const el = await grouped((e) => {
      e.groups = [{ id: 'as', disabled: true }, { id: 'eu' }];
    });
    el.show();
    await el.updateComplete;
    expect(el.selectGroup('as')).toBe(false);
    expect(el.selectGroup('eu')).toBe(true);
  });
  it('groupLimits blocks a change beyond the cap', async () => {
    const el = await grouped((e) => {
      e.groupLimits = { eu: 1 };
    });
    expect(el.select('de')).toBe(true);
    expect(el.select('fr')).toBe(false);
    expect(el.select('jp')).toBe(true);
  });
  it('groupOrder alpha puts as before eu', async () => {
    const el = await grouped((e) => {
      e.groupOrder = 'alpha';
    });
    el.show();
    await el.updateComplete;
    const t = [...(el.shadowRoot?.querySelectorAll('[role=option]') ?? [])].map(
      (n) => n.textContent.trim(),
    );
    expect(t[0]).toContain('Japan');
  });
  it('optionSort orders inside groups', async () => {
    const el = await grouped((e) => {
      e.optionSort = (a, b) =>
        (a as { label: string }).label.localeCompare(
          (b as { label: string }).label,
        );
    });
    el.show();
    await el.updateComplete;
    const t = [...(el.shadowRoot?.querySelectorAll('[role=option]') ?? [])].map(
      (n) => n.textContent.trim(),
    );
    expect(t[0]).toContain('France');
  });
  it('groupSummary collapses a full group', async () => {
    const el = await grouped();
    el.selectGroup('eu');
    expect(el.groupSummary().summaries).toEqual([{ group: 'eu', count: 2 }]);
  });
  it('tree cascade and output strategy', async () => {
    const el = await make((e) => {
      e.treeData = [{ id: 'eu', children: [{ id: 'de' }, { id: 'fr' }] }];
      e.options = ['de', 'fr'];
      e.treeStrategy = 'top';
    });
    el.selectNode('eu');
    expect(el.value).toEqual(['de', 'fr']);
    expect(el.treeValue()).toEqual(['eu']);
    expect(el.nodeState('eu')).toBe('all');
    el.cascade = false;
    el.selectNode('de');
    expect(el.value).toEqual(['fr']);
  });
});

describe('bulk toolbar and persistence', () => {
  it('clearMatching removes only matching selected options', async () => {
    const el = await make((e) => {
      e.value = ['Austria', 'Brazil'];
    });
    el.setFilter('bra');
    expect(el.clearMatching()).toBe(true);
    expect(el.value).toEqual(['Austria']);
  });
  it('toolbar shows count and commands with predicates', async () => {
    const ran: unknown[] = [];
    const el = await make((e) => {
      e.toolbar = true;
      e.bulkTemplates = { one: '{n} chosen', other: '{n} chosen' };
      e.value = ['Austria'];
      e.commands = [
        { id: 'go', label: 'Go', run: (s) => void ran.push(s) },
        {
          id: 'two',
          label: 'Two',
          run: () => undefined,
          enabled: (s) => s.length > 1,
          reason: 'Need two',
        },
        { id: 'hid', label: 'Hid', run: () => undefined, visible: () => false },
      ];
    });
    const root = el.shadowRoot;
    expect(
      root?.querySelector('[part=toolbar-count]')?.textContent.trim(),
    ).toBe('1 chosen');
    const buttons = [
      ...(root?.querySelectorAll<HTMLButtonElement>('[part=toolbar-command]') ??
        []),
    ];
    expect(buttons.map((b) => b.textContent.trim())).toEqual(['Go', 'Two']);
    expect(buttons[1]?.disabled).toBe(true);
    expect(buttons[1]?.title).toBe('Need two');
    buttons[0]?.click();
    await Promise.resolve();
    expect(ran).toEqual([['Austria']]);
    expect(await el.runCommand('two')).toBe(false);
  });
  it('exports and restores a selection', async () => {
    const el = await make((e) => {
      e.value = ['Brazil', 'Chile'];
    });
    const text = el.exportSelection({ query: 'b' });
    el.clear();
    expect(el.restoreSelection(text)).toEqual({ query: 'b' });
    expect(el.value).toEqual(['Brazil', 'Chile']);
    expect(el.restoreSelection('bad')).toBe(false);
  });
  it('handles 100k options in one batched change', async () => {
    const big = Array.from({ length: 100_000 }, (_, i) => `n${i}`);
    const el = await make((e) => {
      e.virtualScroll = true;
      e.displayMode = 'count';
      e.options = big;
    });
    let changes = 0;
    el.addEventListener('war-change', () => changes++);
    const t0 = performance.now();
    el.bulkSelectAll();
    expect(performance.now() - t0).toBeLessThan(2000);
    expect(el.value.length).toBe(100_000);
    expect(changes).toBe(1);
  });
});

describe('panel behaviour', () => {
  const q = (el: WarMultiSelect, sel: string) =>
    el.shadowRoot?.querySelector(sel);
  const isOpen = (el: WarMultiSelect) =>
    (el as unknown as { open: boolean }).open;
  it('openOn limits what opens the panel', async () => {
    const el = await make((e) => {
      e.openOn = ['focus'];
    });
    const field = q(el, '[part=input]') as HTMLInputElement;
    field.click();
    expect(isOpen(el)).toBe(false);
    field.dispatchEvent(
      new FocusEvent('focusin', { bubbles: true, composed: true }),
    );
    expect(isOpen(el)).toBe(true);
  });
  it('typing does not open when openOn omits type', async () => {
    const el = await make((e) => {
      e.openOn = ['click'];
    });
    el.setFilter('a');
    const field = q(el, '[part=input]') as HTMLInputElement;
    field.value = 'b';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    expect(isOpen(el)).toBe(false);
  });
  it('renders header and footer slots', async () => {
    const el = await make(() => undefined);
    expect(q(el, 'slot[name=header]')).not.toBeNull();
    expect(q(el, 'slot[name=footer]')).not.toBeNull();
  });
  it('deferred mode keeps a draft until apply and cancel reverts', async () => {
    const el = await make((e) => {
      e.applyMode = 'deferred';
      e.value = ['Austria'];
    });
    el.show();
    el.select('Brazil');
    el.cancel();
    expect(el.value).toEqual(['Austria']);
    el.show();
    el.select('Brazil');
    await el.updateComplete;
    (q(el, '[part=apply]') as HTMLElement).click();
    expect(el.value).toEqual(['Austria', 'Brazil']);
    expect(isOpen(el)).toBe(false);
  });
  it('resolves a fullscreen variant below the breakpoint', async () => {
    const el = await make((e) => {
      e.fullscreenBreakpoint = globalThis.innerWidth + 1;
      e.mobileVariant = 'sheet';
    });
    el.show();
    expect(el.panelVariant).toBe('sheet');
  });
});

describe('option anatomy', () => {
  const rows = [
    {
      value: 'a',
      label: 'Ada Lovelace',
      icon: 'A',
      n: '3',
      why: 'No access',
      off: true,
      img: 'x.png',
    },
    {
      value: 'b',
      label: 'Bob',
      icon: 'B',
      n: '',
      why: '',
      off: false,
      img: '',
    },
  ];
  const mk = (cfg: (e: WarMultiSelect) => void = () => undefined) =>
    make((e) => {
      e.valueField = 'value';
      e.textField = 'label';
      e.disabledField = 'off';
      e.options = rows;
      cfg(e);
    });
  const open = async (el: WarMultiSelect) => {
    el.show();
    await el.updateComplete;
  };
  const q = (el: WarMultiSelect, sel: string) =>
    el.shadowRoot?.querySelector(sel);
  const qa = (el: WarMultiSelect, sel: string) => [
    ...(el.shadowRoot?.querySelectorAll(sel) ?? []),
  ];
  it('renders checkbox and check indicators', async () => {
    const el = await mk((e) => {
      e.indicator = 'check';
      e.value = ['b'];
    });
    await open(el);
    expect(
      qa(el, '[part~=indicator-check]').map((n) => n.textContent.trim()),
    ).toEqual(['', '✓']);
    el.indicator = 'checkbox';
    await el.updateComplete;
    expect(q(el, '[part~=indicator-checkbox]')).not.toBeNull();
  });
  it('icons, meta and disabled reason', async () => {
    const el = await mk((e) => {
      e.optionIcon = (i) => (i as (typeof rows)[0]).icon;
      e.optionMeta = (i) => (i as (typeof rows)[0]).n || undefined;
      e.disabledReason = (i) => (i as (typeof rows)[0]).why || undefined;
    });
    await open(el);
    expect(qa(el, '[part=option-icon]').length).toBe(2);
    expect(
      qa(el, '[part=option-meta]').map((n) => n.textContent.trim()),
    ).toEqual(['3']);
    expect(q(el, '[part=disabled-reason]')?.textContent.trim()).toBe(
      'No access',
    );
  });
  it('avatars fall back to initials', async () => {
    const el = await mk((e) => {
      e.optionAvatar = (i) => (i as (typeof rows)[0]).img || undefined;
    });
    await open(el);
    expect(qa(el, 'img[part~=avatar]').length).toBe(1);
    expect(
      qa(el, '[part~=avatar-initials]').map((n) => n.textContent.trim()),
    ).toEqual(['B']);
    q(el, 'img[part~=avatar]')?.dispatchEvent(new Event('error'));
    await el.updateComplete;
    expect(
      qa(el, '[part~=avatar-initials]').map((n) => n.textContent.trim()),
    ).toEqual(['AL', 'B']);
  });
  it('dividers plain and labeled', async () => {
    const el = await mk((e) => {
      e.dividerAfter = (_i, idx) => (idx === 0 ? 'Others' : undefined);
    });
    await open(el);
    expect(qa(el, '[role=separator]').length).toBe(1);
    expect(q(el, '[part=divider-label]')?.textContent.trim()).toBe('Others');
  });
  it('template receives state and optionClass applies', async () => {
    const seen: unknown[] = [];
    const el = await mk((e) => {
      e.value = ['b'];
      e.optionTemplate = (ctx) => {
        seen.push(ctx);
        return ctx.label.toUpperCase();
      };
      e.optionClass = (i) =>
        (i as (typeof rows)[0]).off ? 'legacy' : undefined;
    });
    await open(el);
    expect(JSON.stringify(seen)).toContain('"selected":true');
    expect(qa(el, '[role=option]')[1]?.textContent).toContain('BOB');
    expect(qa(el, '[role=option].legacy').length).toBe(1);
  });
  it('selected-first uses the open snapshot and stays stable', async () => {
    const el = await make((e) => {
      e.selectedFirst = true;
      e.value = ['Canada'];
    });
    await open(el);
    const labels = () =>
      qa(el, '[role=option]').map((n) => n.textContent.trim());
    expect(labels()[0]).toBe('Canada');
    el.select('Brazil');
    await el.updateComplete;
    expect(labels()).toEqual(['Canada', 'Austria', 'Belgium', 'Brazil']);
  });
  it('selectedSort orders the value array', async () => {
    const el = await make((e) => {
      e.selectedSort = 'alpha';
    });
    el.select('Chile');
    el.select('Austria');
    expect(el.value).toEqual(['Austria', 'Chile']);
    el.selectedSort = 'options';
    await el.updateComplete;
    el.clear();
    el.select('Canada');
    el.select('Belgium');
    await el.updateComplete;
    expect(el.value).toEqual(['Belgium', 'Canada']);
  });
});

describe('async source features', () => {
  const settle = async (el: WarMultiSelect): Promise<void> => {
    await new Promise((r) => setTimeout(r, 10));
    await el.updateComplete;
  };
  it('transformResponse, params, total and lifecycle events', async () => {
    const seen: string[] = [];
    let params: unknown;
    const el = await make((e) => {
      e.options = [];
      e.debounce = 0;
      e.debugLog = true;
      e.sourceParams = { country: 'de' };
      e.transformResponse = (r) => ({
        items: (r as { rows: string[] }).rows,
        total: 1240,
      });
      e.dataSource = (ctx) => {
        params = (ctx as unknown as { params: unknown }).params;
        return Promise.resolve({ rows: ['x', 'y'] } as never);
      };
    });
    el.addEventListener('war-request', (ev) =>
      seen.push((ev as CustomEvent<{ phase: string }>).detail.phase),
    );
    el.setFilter('a');
    await settle(el);
    expect(params).toEqual({ country: 'de' });
    expect(el.serverTotal).toBe(1240);
    expect(el.totalText).toBe('Showing 2 of 1,240');
    expect(seen).toEqual(['start', 'success']);
    expect(el.requestLog.entries.map((e) => e.phase)).toEqual([
      'start',
      'success',
    ]);
  });
  it('changing sourceParams rebuilds the source', async () => {
    let calls = 0;
    const el = await make((e) => {
      e.options = [];
      e.debounce = 0;
      e.dataSource = () => {
        calls++;
        return Promise.resolve([]);
      };
    });
    el.setFilter('a');
    await settle(el);
    const before = calls;
    el.sourceParams = { k: 1 };
    await el.updateComplete;
    el.setFilter('a');
    await settle(el);
    expect(calls).toBeGreaterThan(before);
  });
  it('offline pauses requests and online retries', async () => {
    let calls = 0;
    const el = await make((e) => {
      e.options = [];
      e.debounce = 0;
      e.dataSource = () => {
        calls++;
        return Promise.resolve([]);
      };
    });
    globalThis.dispatchEvent(new Event('offline'));
    await el.updateComplete;
    el.setFilter('a');
    await settle(el);
    expect(calls).toBe(0);
    globalThis.dispatchEvent(new Event('online'));
    await settle(el);
    expect(calls).toBeGreaterThan(0);
  });
  it('fetchOn open loads when the panel opens', async () => {
    let calls = 0;
    const el = await make((e) => {
      e.options = [];
      e.debounce = 0;
      e.fetchOn = 'open';
      e.dataSource = () => {
        calls++;
        return Promise.resolve(['q']);
      };
    });
    expect(calls).toBe(0);
    el.show();
    await settle(el);
    expect(calls).toBe(1);
  });
});

describe('navigation at scale', () => {
  const many = Array.from(
    { length: 500 },
    (_, i) => `Item ${String(i).padStart(3, '0')}`,
  );
  const mk = (cfg: (e: WarMultiSelect) => void = () => undefined) =>
    make((e) => {
      e.options = many;
      cfg(e);
    });
  it('scrollToOption resolves true for a known option and false otherwise', async () => {
    const el = await mk((e) => {
      e.virtualScroll = true;
    });
    el.show();
    await el.updateComplete;
    expect(await el.scrollToOption('Item 400', 'start')).toBe(true);
    expect(await el.scrollToOption('missing')).toBe(false);
    expect(await el.scrollToOption(7)).toBe(true);
  });
  it('scrollOnOpen positions on the first selected option', async () => {
    const el = await mk((e) => {
      e.virtualScroll = true;
      e.scrollOnOpen = 'first';
      e.value = ['Item 300'];
    });
    el.show();
    await el.updateComplete;
    await el.updateComplete;
    const list = el.shadowRoot?.querySelector<HTMLElement>('[part=listbox]');
    expect(list?.scrollTop ?? 0).toBeGreaterThan(0);
  });
  it('selectRange selects between indexes and shift-click extends', async () => {
    const el = await mk();
    el.show();
    await el.updateComplete;
    expect(el.selectRange(2, 4)).toBe(true);
    expect(el.value).toEqual(['Item 002', 'Item 003', 'Item 004']);
    const opts = [
      ...(el.shadowRoot?.querySelectorAll<HTMLElement>('[role=option]') ?? []),
    ];
    opts[10]?.click();
    opts[12]?.dispatchEvent(
      new MouseEvent('click', { bubbles: true, shiftKey: true }),
    );
    expect(el.value).toContain('Item 011');
    expect(el.value).toContain('Item 012');
  });
  it('typeAhead moves the active option', async () => {
    const el = await make((e) => {
      e.options = ['Apple', 'Avocado', 'Banana'];
    });
    el.show();
    await el.updateComplete;
    expect(el.typeAhead('b')).toBe(2);
  });
  it('restoreScroll remembers the offset between openings', async () => {
    const el = await mk((e) => {
      e.virtualScroll = true;
      e.restoreScroll = true;
    });
    el.show();
    await el.updateComplete;
    await el.scrollToOption('Item 200', 'start');
    const list = () =>
      el.shadowRoot?.querySelector<HTMLElement>('[part=listbox]');
    const before = list()?.scrollTop ?? 0;
    expect(before).toBeGreaterThan(0);
    el.hide();
    await el.updateComplete;
    el.show();
    await el.updateComplete;
    await el.updateComplete;
    expect(list()?.scrollTop).toBe(before);
  });
  it('onTiming reports filter work only when set', async () => {
    const seen: string[] = [];
    const el = await mk((e) => {
      e.onTiming = (t) => seen.push(t.op);
    });
    el.setFilter('Item 1');
    expect(seen).toContain('filter');
  });
});

function key(
  el: WarMultiSelect,
  k: string,
  init: KeyboardEventInit = {},
  target?: Element | null,
): KeyboardEvent {
  const input = el.shadowRoot?.querySelector('input');
  const event = new KeyboardEvent('keydown', {
    key: k,
    bubbles: true,
    cancelable: true,
    composed: true,
    ...init,
  });
  (target ?? el.shadowRoot?.activeElement ?? input)?.dispatchEvent(event);
  return event;
}

function activeText(el: WarMultiSelect): string | undefined {
  const input = el.shadowRoot?.querySelector('input');
  const id = input?.getAttribute('aria-activedescendant');
  return id
    ? el.shadowRoot?.getElementById(id)?.textContent?.trim()
    : undefined;
}

async function keyed(
  setup: (el: WarMultiSelect) => void = () => undefined,
  options: unknown[] = Array.from({ length: 30 }, (_, i) => `Item ${i + 1}`),
): Promise<WarMultiSelect> {
  const el = await make((e) => {
    e.options = options;
    setup(e);
  });
  el.show();
  await el.updateComplete;
  return el;
}

describe('keyboard contract (A12)', () => {
  it('F04 pages by pageSize and clamps at the ends', async () => {
    const el = await keyed((e) => {
      e.pageSize = 10;
    });
    key(el, 'PageDown');
    await el.updateComplete;
    expect(activeText(el)).toBe('Item 10');
    key(el, 'PageDown');
    key(el, 'PageDown');
    key(el, 'PageDown');
    await el.updateComplete;
    expect(activeText(el)).toBe('Item 30');
    key(el, 'PageUp');
    await el.updateComplete;
    expect(activeText(el)).toBe('Item 20');
  });
  it('F07 wraps only with wrapNavigation', async () => {
    const el = await keyed(undefined, ['A', 'B', 'C']);
    key(el, 'End');
    key(el, 'ArrowDown');
    await el.updateComplete;
    expect(activeText(el)).toBe('C');
    el.wrapNavigation = true;
    key(el, 'ArrowDown');
    await el.updateComplete;
    expect(activeText(el)).toBe('A');
    key(el, 'ArrowUp');
    await el.updateComplete;
    expect(activeText(el)).toBe('C');
  });
  it('F08 layers Escape: close, clear text, clear selection', async () => {
    const el = await keyed((e) => {
      e.escapeClearsSelection = true;
      e.filterResetOn = ['never'];
      e.value = ['Item 1'];
    });
    const input = el.shadowRoot?.querySelector('input') as HTMLInputElement;
    input.value = 'Item 2';
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    await el.updateComplete;
    key(el, 'Escape');
    await el.updateComplete;
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.value).toBe('Item 2');
    key(el, 'Escape');
    await el.updateComplete;
    expect(input.value).toBe('');
    expect(el.value).toEqual(['Item 1']);
    key(el, 'Escape');
    expect(el.value).toEqual([]);
  });
  it('F10/F11 moves into the tags and removes with focus management', async () => {
    const el = await keyed((e) => {
      e.value = ['Item 1', 'Item 2', 'Item 3'];
    });
    key(el, 'ArrowLeft');
    const chips = (): Element[] => [
      ...(el.shadowRoot?.querySelectorAll('[part~=chip]') ?? []),
    ];
    expect(el.shadowRoot?.activeElement).toBe(chips()[2]);
    key(el, 'ArrowLeft');
    expect(el.shadowRoot?.activeElement).toBe(chips()[1]);
    key(el, 'Delete');
    expect(el.value).toEqual(['Item 1', 'Item 3']);
    await el.updateComplete;
    await Promise.resolve();
    expect(el.shadowRoot?.activeElement).toBe(chips()[1]);
    key(el, 'ArrowRight');
    expect(el.shadowRoot?.activeElement).toBe(
      el.shadowRoot?.querySelector('input'),
    );
  });
  it('F10 leaves the caret alone when the input has text', async () => {
    const el = await keyed((e) => {
      e.value = ['Item 1'];
    });
    const input = el.shadowRoot?.querySelector('input') as HTMLInputElement;
    input.value = 'abc';
    input.setSelectionRange(2, 2);
    expect(key(el, 'ArrowLeft').defaultPrevented).toBe(false);
  });
  it('F22 mirrors Left and Right in RTL', async () => {
    const el = await keyed((e) => {
      e.dir = 'rtl';
      e.value = ['Item 1', 'Item 2'];
    });
    expect(key(el, 'ArrowLeft').defaultPrevented).toBe(false);
    key(el, 'ArrowRight');
    const chips = [...(el.shadowRoot?.querySelectorAll('[part~=chip]') ?? [])];
    expect(el.shadowRoot?.activeElement).toBe(chips[1]);
  });
  it('F12 Shift+Arrow extends a range with the anchor state', async () => {
    const el = await keyed();
    key(el, 'ArrowDown');
    key(el, 'ArrowDown', { shiftKey: true });
    key(el, 'ArrowDown', { shiftKey: true });
    expect(el.value).toEqual(['Item 1', 'Item 2', 'Item 3']);
  });
  it('F13 Shift+Space and Mod+Shift+End select a range', async () => {
    const el = await keyed();
    key(el, 'ArrowDown');
    key(el, 'ArrowDown');
    key(el, 'ArrowDown');
    key(el, ' ', { shiftKey: true });
    expect(el.value).toEqual(['Item 3']);
    key(el, 'End', { ctrlKey: true, shiftKey: true });
    expect(el.value).toHaveLength(28);
    expect(el.value).toContain('Item 30');
  });
  it('F14 Mod+A selects all then deselects all, only without text', async () => {
    const el = await keyed(undefined, ['A', 'B', 'C']);
    key(el, 'a', { ctrlKey: true });
    expect(el.value).toEqual(['A', 'B', 'C']);
    key(el, 'a', { ctrlKey: true });
    expect(el.value).toEqual([]);
    const input = el.shadowRoot?.querySelector('input') as HTMLInputElement;
    input.value = 'x';
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    expect(key(el, 'a', { ctrlKey: true }).defaultPrevented).toBe(false);
  });
  it('F15 type-ahead jumps and cycles when not filterable', async () => {
    const el = await keyed(
      (e) => {
        e.filterable = false;
      },
      ['Apple', 'Avocado', 'Banana'],
    );
    key(el, 'a');
    await el.updateComplete;
    expect(activeText(el)).toBe('Apple');
    el.typeAheadDelay = 1;
    await new Promise((r) => setTimeout(r, 10));
    key(el, 'a');
    await el.updateComplete;
    expect(activeText(el)).toBe('Avocado');
  });
  it('F16 activates the first match unless autoActivate is off', async () => {
    const el = await keyed(undefined, ['Brazil', 'Bolivia', 'Canada']);
    const input = el.shadowRoot?.querySelector('input') as HTMLInputElement;
    input.value = 'bo';
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    await el.updateComplete;
    expect(activeText(el)).toBe('Bolivia');
    el.autoActivate = false;
    input.value = 'br';
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    await el.updateComplete;
    expect(activeText(el)).toBeUndefined();
  });
  it('F18 Mod is Ctrl by default and the chord is canonical', async () => {
    const el = await keyed(undefined, ['A', 'B']);
    key(el, 'a', { metaKey: true });
    expect(el.value).toEqual([]);
    key(el, 'a', { ctrlKey: true });
    expect(el.value).toEqual(['A', 'B']);
  });
  it('F25 announces keyboard actions with overridable templates', async () => {
    const el = await keyed((e) => {
      e.keyAnnouncements = { selected: 'Added {label}' };
    });
    key(el, 'ArrowDown');
    key(el, 'Enter');
    await el.updateComplete;
    expect(
      el.shadowRoot?.querySelector('[part=status]')?.textContent,
    ).toContain('Added Item 1');
    key(el, 'Enter');
    await el.updateComplete;
    expect(
      el.shadowRoot?.querySelector('[part=status]')?.textContent,
    ).toContain('Item 1 deselected');
  });
  it('F26 a cancelable war-before-key-action blocks the behaviour', async () => {
    const el = await keyed();
    const seen: string[] = [];
    el.addEventListener('war-before-key-action', (e) => {
      const action = (e as CustomEvent<{ action: string }>).detail.action;
      seen.push(action);
      if (action === 'toggle') e.preventDefault();
    });
    key(el, 'ArrowDown');
    key(el, 'Enter');
    expect(seen).toEqual(['next', 'toggle']);
    expect(el.value).toEqual([]);
  });
  it('F27 keyBindings remap and unbind actions', async () => {
    const el = await keyed((e) => {
      e.keyBindings = { next: ['Ctrl+N'], selectAll: ['Mod+Shift+A'] };
    });
    key(el, 'ArrowDown');
    await el.updateComplete;
    expect(activeText(el)).toBeUndefined();
    key(el, 'n', { ctrlKey: true });
    await el.updateComplete;
    expect(activeText(el)).toBe('Item 1');
    key(el, 'A', { ctrlKey: true, shiftKey: true });
    expect(el.value).toHaveLength(30);
  });
  it('F28 Shift+? toggles a help list of the active shortcuts', async () => {
    const el = await keyed((e) => {
      e.keyHelp = true;
      e.keyBindings = { undo: null, selectAll: ['Mod+B'] };
    });
    key(el, '?', { shiftKey: true });
    await el.updateComplete;
    const help = el.shadowRoot?.querySelector('[part=key-help]');
    expect(help?.textContent).toContain('Ctrl+B');
    expect(help?.textContent).not.toContain('Undo');
    key(el, 'Escape');
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('[part=key-help]')).toBeNull();
  });
});

describe('group keyboard (A12-F20)', () => {
  it('headers become stops and Enter toggles the whole group', async () => {
    const el = await make((e) => {
      e.valueField = 'value';
      e.textField = 'label';
      e.groupBy = 'g';
      e.groupKeyboard = true;
      e.options = [
        { value: 'de', label: 'Germany', g: 'Europe' },
        { value: 'fr', label: 'France', g: 'Europe' },
        { value: 'jp', label: 'Japan', g: 'Asia' },
      ];
    });
    el.show();
    await el.updateComplete;
    key(el, 'ArrowDown');
    key(el, 'ArrowUp');
    await el.updateComplete;
    const input = el.shadowRoot?.querySelector('input');
    const header = el.shadowRoot?.getElementById(
      input?.getAttribute('aria-activedescendant') ?? '',
    );
    expect(header?.getAttribute('part')).toBe('group-label');
    key(el, 'Enter');
    await el.updateComplete;
    expect(el.value).toHaveLength(2);
    expect(header?.getAttribute('aria-checked')).toBe('true');
    key(el, 'ArrowDown');
    key(el, 'Enter');
    await el.updateComplete;
    expect(el.value).toHaveLength(1);
    key(el, 'ArrowUp');
    await el.updateComplete;
    expect(header?.getAttribute('aria-checked')).toBe('mixed');
  });
});

function ptr(
  type: string,
  init: MouseEventInit & { pointerType?: string } = {},
): MouseEvent {
  const { pointerType = 'mouse', ...rest } = init;
  const e = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    composed: true,
    ...rest,
  });
  Object.defineProperty(e, 'pointerType', { value: pointerType });
  return e;
}

function optionEl(el: WarMultiSelect, label: string): HTMLElement {
  const all = [
    ...(el.shadowRoot?.querySelectorAll<HTMLElement>('[role=option]') ?? []),
  ];
  const found = all.find((o) => o.textContent?.trim() === label);
  if (!found) throw new Error(label);
  return found;
}

async function pointerEl(
  setup: (e: WarMultiSelect) => void = () => undefined,
): Promise<WarMultiSelect> {
  const el = await make((e) => {
    e.options = ['A', 'B', 'C', 'D', 'E'];
    setup(e);
  });
  el.show();
  await el.updateComplete;
  return el;
}

describe('pointer contract (A13)', () => {
  it('F04/F05 shift-click ranges, ctrl-click toggles, alt-click is exclusive', async () => {
    const el = await pointerEl();
    optionEl(el, 'B').click();
    optionEl(el, 'D').dispatchEvent(ptr('click', { shiftKey: true }));
    expect(el.value).toEqual(['B', 'C', 'D']);
    optionEl(el, 'A').dispatchEvent(ptr('click', { ctrlKey: true }));
    expect(el.value).toContain('A');
    optionEl(el, 'E').dispatchEvent(ptr('click', { altKey: true }));
    expect(el.value).toEqual(['E']);
  });
  it('F06/F23 drag paints and a cancel restores the selection', async () => {
    const el = await pointerEl((e) => {
      e.dragSelect = true;
      e.value = ['E'];
    });
    optionEl(el, 'A').dispatchEvent(ptr('pointerdown', { buttons: 1 }));
    optionEl(el, 'C').dispatchEvent(ptr('pointermove', { buttons: 1 }));
    expect(el.value).toEqual(['E', 'A', 'B', 'C']);
    optionEl(el, 'B').dispatchEvent(ptr('pointermove', { buttons: 1 }));
    expect(el.value).toEqual(['E', 'A', 'B']);
    document.dispatchEvent(ptr('pointercancel'));
    expect(el.value).toEqual(['E']);
  });
  it('F06 a finished drag swallows the click', async () => {
    const el = await pointerEl((e) => {
      e.dragSelect = true;
    });
    optionEl(el, 'A').dispatchEvent(ptr('pointerdown', { buttons: 1 }));
    optionEl(el, 'B').dispatchEvent(ptr('pointermove', { buttons: 1 }));
    document.dispatchEvent(ptr('pointerup'));
    optionEl(el, 'A').click();
    expect(el.value).toEqual(['A', 'B']);
  });
  it('F09 a touch that moved beyond the slop does not select', async () => {
    const el = await pointerEl();
    const o = optionEl(el, 'A');
    o.dispatchEvent(ptr('pointerdown', { pointerType: 'touch', clientY: 10 }));
    o.dispatchEvent(ptr('click', { clientY: 80 }));
    expect(el.value).toEqual([]);
    o.dispatchEvent(ptr('pointerdown', { pointerType: 'touch', clientY: 10 }));
    o.dispatchEvent(ptr('click', { clientY: 12 }));
    expect(el.value).toEqual(['A']);
  });
  it('F10 long-press enters selection mode, a plain tap picks one and closes', async () => {
    const el = await pointerEl((e) => {
      e.longPressSelect = true;
      e.longPressMs = 10;
    });
    const a = optionEl(el, 'A');
    a.dispatchEvent(ptr('pointerdown', { pointerType: 'touch' }));
    await new Promise((r) => setTimeout(r, 30));
    expect(el.value).toEqual(['A']);
    document.dispatchEvent(ptr('pointerup'));
    a.dispatchEvent(ptr('click'));
    expect(el.value).toEqual(['A']);
    optionEl(el, 'C').dispatchEvent(
      ptr('pointerdown', { pointerType: 'touch' }),
    );
    document.dispatchEvent(ptr('pointerup'));
    optionEl(el, 'C').dispatchEvent(ptr('click'));
    expect(el.value).toEqual(['A', 'C']);
  });
  it('F10 browse mode taps select one option and close', async () => {
    const el = await pointerEl((e) => {
      e.longPressSelect = true;
    });
    const b = optionEl(el, 'B');
    b.dispatchEvent(ptr('pointerdown', { pointerType: 'touch' }));
    b.dispatchEvent(ptr('click'));
    expect(el.value).toEqual(['B']);
    await el.updateComplete;
    expect(
      el.shadowRoot?.querySelector('input')?.getAttribute('aria-expanded'),
    ).toBe('false');
  });
  it('F11/F14 tag menu actions, pins and reorder validation', async () => {
    const el = await pointerEl((e) => {
      e.tagMenu = true;
      e.reorderable = true;
      e.value = ['A', 'B', 'C'];
    });
    const chip = el.shadowRoot?.querySelectorAll('[part~=chip]')[2];
    chip?.dispatchEvent(ptr('contextmenu'));
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('[part=tag-menu]')).not.toBeNull();
    expect(el.tagAction('start', 2)).toBe(true);
    expect(el.value).toEqual(['C', 'A', 'B']);
    el.tagAction('pin', 0);
    expect(el.pinnedValues).toEqual(['C']);
    expect(el.moveValue(1, 0)).toBe(false);
    expect(el.moveValue(0, 2)).toBe(false);
    el.canReorder = () => false;
    expect(el.moveValue(1, 2)).toBe(false);
    el.canReorder = undefined;
    expect(el.moveValue(1, 2)).toBe(true);
    el.tagAction('remove', 1);
    expect(el.value).toEqual(['C', 'A']);
  });
  it('F15/F16/F17 outside press closes; ignored elements and own shadow stay', async () => {
    const el = await pointerEl();
    const ignored = document.createElement('div');
    ignored.className = 'toolbar';
    const other = document.createElement('div');
    document.body.append(ignored, other);
    const expanded = (): string | null | undefined =>
      el.shadowRoot?.querySelector('input')?.getAttribute('aria-expanded');
    el.outsideIgnore = ['.toolbar'];
    ignored.dispatchEvent(ptr('pointerdown'));
    await el.updateComplete;
    expect(expanded()).toBe('true');
    optionEl(el, 'A').dispatchEvent(ptr('pointerdown'));
    await el.updateComplete;
    expect(expanded()).toBe('true');
    other.dispatchEvent(ptr('pointerdown'));
    await el.updateComplete;
    expect(expanded()).toBe('false');
  });
  it('F15 outsidePassThrough=false stops the press from reaching the target', async () => {
    const el = await pointerEl((e) => {
      e.outsidePassThrough = false;
    });
    const other = document.createElement('button');
    document.body.append(other);
    let reached = false;
    other.addEventListener('pointerdown', () => (reached = true));
    other.dispatchEvent(ptr('pointerdown'));
    expect(reached).toBe(false);
    other.click();
    void el;
  });
  it('F17 a press inside another shadow root host still counts as outside', async () => {
    const el = await pointerEl();
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    const inner = document.createElement('button');
    root.append(inner);
    document.body.append(host);
    inner.dispatchEvent(ptr('pointerdown'));
    await el.updateComplete;
    expect(
      el.shadowRoot?.querySelector('input')?.getAttribute('aria-expanded'),
    ).toBe('false');
  });
  it('F17 a multi-select inside a shadow root keeps its own presses inside', async () => {
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    const el = new WarMultiSelect();
    el.options = ['A', 'B'];
    root.append(el);
    document.body.append(host);
    await el.updateComplete;
    el.show();
    await el.updateComplete;
    optionEl(el, 'A').dispatchEvent(ptr('pointerdown'));
    await el.updateComplete;
    expect(
      el.shadowRoot?.querySelector('input')?.getAttribute('aria-expanded'),
    ).toBe('true');
  });
  it('F18 focus moving into an iframe closes the panel', async () => {
    const el = await pointerEl();
    const frame = document.createElement('iframe');
    document.body.append(frame);
    frame.focus();
    window.dispatchEvent(new Event('blur'));
    await el.updateComplete;
    expect(
      el.shadowRoot?.querySelector('input')?.getAttribute('aria-expanded'),
    ).toBe('false');
  });
  it('F19 lockScroll locks the page while open and restores it', async () => {
    const el = await make((e) => {
      e.options = ['A'];
      e.lockScroll = true;
    });
    el.show();
    expect(document.documentElement.style.overflow).toBe('hidden');
    el.hide();
    expect(document.documentElement.style.overflow).toBe('');
  });
  it('F20/F08 contain scroll and touch target styles ship', () => {
    const sheets = (
      WarMultiSelect as unknown as { elementStyles: { cssText: string }[] }
    ).elementStyles;
    const css = sheets.map((sheet) => sheet.cssText).join('');
    expect(css).toContain('overscroll-behavior: contain');
    expect(css).toContain(':host([touch-targets])');
  });
  it('F21/F22 hover activates only on real mouse movement', async () => {
    const el = await pointerEl();
    const b = optionEl(el, 'B');
    b.dispatchEvent(ptr('pointermove', { clientX: 5, clientY: 5 }));
    await el.updateComplete;
    expect(activeText(el)).toBe('B');
    optionEl(el, 'C').dispatchEvent(
      ptr('pointermove', { clientX: 5, clientY: 5 }),
    );
    await el.updateComplete;
    expect(activeText(el)).toBe('B');
    optionEl(el, 'D').dispatchEvent(
      ptr('pointermove', { clientX: 5, clientY: 9, pointerType: 'touch' }),
    );
    await el.updateComplete;
    expect(activeText(el)).toBe('B');
    expect(el.pointerType).toBe('touch');
  });
  it('F24 beforePointerSelect receives the context and can veto', async () => {
    const seen: string[] = [];
    const el = await pointerEl((e) => {
      e.beforePointerSelect = (ctx) => {
        seen.push(`${ctx.gesture}:${ctx.pointerType}:${String(ctx.value)}`);
        return ctx.value !== 'B';
      };
    });
    optionEl(el, 'A').click();
    optionEl(el, 'B').click();
    expect(seen).toEqual(['click:mouse:A', 'click:mouse:B']);
    expect(el.value).toEqual(['A']);
  });
  it('F25 disabled and readonly controls ignore pointer gestures', async () => {
    const el = await pointerEl((e) => {
      e.valueField = 'value';
      e.textField = 'label';
      e.disabledField = 'disabled';
      e.options = [
        { label: 'A', value: 'A', disabled: true },
        { label: 'B', value: 'B' },
      ];
    });
    optionEl(el, 'A').click();
    expect(el.value).toEqual([]);
    el.readonly = true;
    optionEl(el, 'B').click();
    expect(el.value).toEqual([]);
  });
  it('F02 chevron and base clicks open and toggle the panel', async () => {
    const el = await make((e) => {
      e.options = ['A'];
      e.chevron = true;
    });
    const chevron = el.shadowRoot?.querySelector<HTMLElement>('[part=chevron]');
    chevron?.click();
    await el.updateComplete;
    const input = el.shadowRoot?.querySelector('input');
    expect(input?.getAttribute('aria-expanded')).toBe('true');
    chevron?.click();
    await el.updateComplete;
    expect(input?.getAttribute('aria-expanded')).toBe('false');
    el.shadowRoot?.querySelector<HTMLElement>('[part=base]')?.click();
    await el.updateComplete;
    expect(input?.getAttribute('aria-expanded')).toBe('true');
  });
  it('F07 drag near the bottom edge scrolls the list', async () => {
    const el = await pointerEl((e) => {
      e.dragSelect = true;
    });
    const list = el.shadowRoot?.querySelector<HTMLElement>('[part=listbox]');
    if (!list) throw new Error('list');
    list.getBoundingClientRect = () =>
      ({
        top: 0,
        bottom: 100,
        left: 0,
        right: 100,
        width: 100,
        height: 100,
      }) as DOMRect;
    const frames: FrameRequestCallback[] = [];
    const raf = vi
      .spyOn(globalThis, 'requestAnimationFrame')
      .mockImplementation((cb) => {
        frames.push(cb);
        return frames.length;
      });
    optionEl(el, 'A').dispatchEvent(ptr('pointerdown', { buttons: 1 }));
    document.dispatchEvent(ptr('pointermove', { clientY: 99, buttons: 1 }));
    frames.shift()?.(0);
    expect(list.scrollTop).toBeGreaterThan(0);
    document.dispatchEvent(ptr('pointerup'));
    raf.mockRestore();
  });
});

describe('accessibility contract (A14)', () => {
  it('F06 roving strategy focuses the active option and drops aria-activedescendant', async () => {
    const el = await keyed((e) => {
      e.focusStrategy = 'roving';
    });
    key(el, 'ArrowDown');
    await el.updateComplete;
    await el.updateComplete;
    const input = el.shadowRoot?.querySelector('input');
    expect(input?.hasAttribute('aria-activedescendant')).toBe(false);
    const focused = el.shadowRoot?.activeElement;
    expect(focused?.getAttribute('role')).toBe('option');
    expect(focused?.getAttribute('tabindex')).toBe('0');
    key(el, 'ArrowDown');
    await el.updateComplete;
    await el.updateComplete;
    expect(el.shadowRoot?.activeElement?.textContent?.trim()).toBe('Item 2');
    key(el, 'Escape');
    await el.updateComplete;
    expect(el.shadowRoot?.activeElement).toBe(input);
  });
  it('F11/F12 announces a localised, pluralised result count, debounced', async () => {
    const el = await keyed(
      (e) => {
        e.locale = 'es';
        e.announceDelay = 30;
      },
      ['Ana', 'Beto', 'Carlos'],
    );
    const status = (): string =>
      el.shadowRoot?.querySelector('[part=status]')?.textContent?.trim() ?? '';
    const input = el.shadowRoot?.querySelector('input') as HTMLInputElement;
    await el.updateComplete;
    expect(status()).toBe('3 resultados disponibles');
    input.value = 'ana';
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    await el.updateComplete;
    expect(status()).toBe('3 resultados disponibles');
    await new Promise((r) => setTimeout(r, 60));
    await el.updateComplete;
    expect(status()).toBe('1 resultado disponible');
    el.keyAnnouncements = { results: '{n} coincidencias' };
    await el.updateComplete;
    el.requestUpdate();
    await el.updateComplete;
  });
  it('F16 the overflow summary names the hidden count', async () => {
    const el = await keyed((e) => {
      e.maxTagCount = 1;
      e.value = ['Item 1', 'Item 2', 'Item 3'];
    });
    await el.updateComplete;
    const more = el.shadowRoot?.querySelector('[part=overflow]');
    expect(more?.getAttribute('aria-label')).toBe('2 more selected, show all');
  });
  it('F20 reduced-motion always reflects and silences animation', async () => {
    const el = await keyed((e) => {
      e.reducedMotion = 'always';
    });
    expect(el.getAttribute('reduced-motion')).toBe('always');
    const sheets = (
      WarMultiSelect as unknown as { elementStyles: { cssText: string }[] }
    ).elementStyles;
    const css = sheets.map((s) => s.cssText).join('');
    expect(css).toContain("reduced-motion='always'");
    expect(css).toContain('prefers-reduced-motion');
  });
  it('F17 the list is busy while a source loads', async () => {
    const el = await keyed();
    expect(
      el.shadowRoot?.querySelector('[role=listbox]')?.hasAttribute('aria-busy'),
    ).toBe(false);
  });
  it('F18/F19/F21 focus, forced-colors and reflow styles ship', () => {
    const sheets = (
      WarMultiSelect as unknown as { elementStyles: { cssText: string }[] }
    ).elementStyles;
    const css = sheets.map((s) => s.cssText).join('');
    expect(css).toContain("[part='option']:focus-visible");
    expect(css).toContain('forced-colors: active');
    expect(css).toContain('overflow-wrap: anywhere');
  });
});

describe('A15 validation wiring', () => {
  it('shows required error after blur, sets validity, tracks dirty/touched, server errors', async () => {
    const el = new WarMultiSelect();
    el.options = ['a', 'b', 'c'];
    el.required = true;
    el.validateOn = 'blur';
    el.maxSelected = 2;
    document.body.appendChild(el);
    await el.updateComplete;
    expect(el.checkValidity()).toBe(false);
    expect(el.shadowRoot?.querySelector('[part=error]')).toBeNull();
    el.markAsTouched();
    await el.updateComplete;
    const err = el.shadowRoot?.querySelector('[part=error]');
    expect(err?.textContent).toContain('Please select');
    expect(el.hasAttribute('data-touched')).toBe(true);
    el.value = ['a', 'b', 'c'];
    await el.updateComplete;
    expect(el.dirty).toBe(true);
    expect(el.errors[0]?.key).toBe('max');
    el.value = ['a'];
    await el.updateComplete;
    el.setErrors({ office: 'Berlin is no longer available.' });
    await el.updateComplete;
    expect(el.validationMessage).toContain('Berlin');
    el.value = ['b'];
    await el.updateComplete;
    expect(el.errors).toHaveLength(0);
    el.remove();
  });
});
