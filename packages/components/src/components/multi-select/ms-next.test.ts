import { afterEach, describe, expect, it } from 'vitest';
import {
  multiSelectExportFiles,
  multiSelectFromNativeSelect,
  multiSelectPermalinkDecode,
} from './ms-docs.js';
import {
  MULTI_SELECT_MODERATE_POLICY,
  MultiSelectDedupe,
  multiSelectCleanOptions,
  multiSelectClamp,
  multiSelectLabelOf,
  multiSelectParsePaste,
  multiSelectSafeAssign,
  multiSelectSafeCall,
  multiSelectSanitizeHtml,
  multiSelectSanitizeText,
  multiSelectValidateResponse,
  multiSelectWithTimeout,
} from './ms-safety.js';
import {
  multiSelectIsTap,
  multiSelectKeyboardInset,
  multiSelectNearestSnap,
  multiSelectPlaceholderFor,
  multiSelectResolvePanelMode,
  multiSelectShouldAutofocus,
} from './ms-mobile.js';
import {
  multiSelectBenchCompare,
  multiSelectBenchRun,
  multiSelectBudgetCheck,
  multiSelectLeakProbe,
} from './ms-perf.js';
import {
  createMultiSelect,
  multiSelectAdapterNames,
  multiSelectParityMatrix,
} from './ms-factory.js';
import {
  createMultiSelectMachine,
  multiSelectMemoryStorage,
  multiSelectMigrate,
  multiSelectUrlDecode,
  multiSelectUrlEncode,
} from './ms-api.js';
import {
  MultiSelectPageCache,
  multiSelectAnchorIndex,
  multiSelectBatches,
  multiSelectFilterChunked,
  multiSelectPagesFor,
  multiSelectPerfReport,
  multiSelectQueryAllowed,
} from './ms-large.js';
import {
  multiSelectContrast,
  multiSelectMissingTokens,
  multiSelectThemeCss,
} from './ms-theme.js';
import { multiSelectTouchTarget } from './ms-pointer.js';
import { WarMultiSelect } from './war-multi-select.js';

async function make(
  setup: (el: WarMultiSelect) => void,
): Promise<WarMultiSelect> {
  const el = new WarMultiSelect();
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.replaceChildren();
});

const rows = [
  { value: 'de', label: 'Germany', g: 'Europe' },
  { value: 'fr', label: 'France', g: 'Europe' },
  { value: 'jp', label: 'Japan', g: 'Asia' },
];

describe('MULT-A06-F03 group header template', () => {
  it('replaces the header label and sets the class', async () => {
    const el = await make((e) => {
      e.valueField = 'value';
      e.textField = 'label';
      e.groupBy = 'g';
      e.options = rows;
      e.value = ['de'];
      e.groupHeaderTemplate = (c) => `${c.label}:${c.selected}/${c.total}`;
      e.groupHeaderClass = (k) => `h-${k}`;
    });
    el.show();
    await el.updateComplete;
    const heads = [
      ...(el.shadowRoot?.querySelectorAll('[part=group-label]') ?? []),
    ];
    expect(heads.map((h) => h.textContent?.trim())).toEqual([
      'Europe:1/2',
      'Asia:0/1',
    ]);
    expect(heads[0]?.classList.contains('h-Europe')).toBe(true);
  });
});

describe('MULT-A06-F16 nested groups', () => {
  it('indents levels and cuts at maxDepth', async () => {
    const el = await make((e) => {
      e.treeData = [
        {
          id: 'a',
          children: [
            { id: 'b', children: [{ id: 'c', children: [{ id: 'd' }] }] },
          ],
        },
      ];
      e.indentSize = 10;
      e.maxDepth = 2;
    });
    const rows = el.treeRows();
    expect(rows.map((r) => [r.id, r.indent])).toEqual([
      ['a', 0],
      ['b', 10],
      ['c', 20],
    ]);
    expect(rows[2]?.truncated).toBe(true);
    expect(rows[0]?.hasChildren).toBe(true);
  });
});

describe('MULT-A06-F20 lazy children', () => {
  it('loads once, reports failure and retries', async () => {
    let calls = 0;
    const el = await make((e) => {
      e.textField = 'label';
      e.treeData = [{ id: 'eu' }];
      e.loadChildren = () => {
        calls += 1;
        if (calls === 1) return Promise.reject(new Error('x'));
        return Promise.resolve([{ id: 'de' }]);
      };
    });
    const events: string[] = [];
    el.addEventListener('war-node-loading', (ev) =>
      events.push(
        String((ev as CustomEvent<{ loading: boolean }>).detail.loading),
      ),
    );
    el.addEventListener('war-load-error', () => events.push('error'));
    expect(await el.expandNode('eu')).toBe(false);
    expect(el.failedNodes.has('eu')).toBe(true);
    expect(await el.retryLoadChildren('eu')).toBe(true);
    expect(el.failedNodes.has('eu')).toBe(false);
    expect(el.treeRows().map((r) => r.id)).toEqual(['eu', 'de']);
    expect(await el.expandNode('eu')).toBe(false);
    expect(calls).toBe(2);
    expect(events).toEqual(['true', 'error', 'false', 'true', 'false']);
  });
});

describe('MULT-A06-F21 cascading columns', () => {
  it('adds a column per open level', async () => {
    const el = await make((e) => {
      e.panelLayout = 'columns';
      e.treeData = [
        { id: 'eu', children: [{ id: 'de', children: [{ id: 'by' }] }] },
        { id: 'as' },
      ];
    });
    expect(el.getAttribute('panel-layout')).toBe('columns');
    expect(el.columns()).toHaveLength(1);
    expect(el.columns(['eu']).map((c) => c.map((n) => n.id))).toEqual([
      ['eu', 'as'],
      ['de'],
    ]);
    expect(el.columns(['eu', 'de'])).toHaveLength(3);
    expect(el.columns(['as'])).toHaveLength(1);
    expect(el.expandTrigger).toBe('click');
  });
});

describe('MULT-A06-F22 group jump keys', () => {
  it('jumps between groups with the configured keys', async () => {
    const el = await make((e) => {
      e.valueField = 'value';
      e.textField = 'label';
      e.groupBy = 'g';
      e.options = rows;
      e.groupJumpKeys = ['PageUp', 'PageDown'];
    });
    el.show();
    await el.updateComplete;
    const input = el.shadowRoot?.querySelector('[part=input]');
    const press = async (key: string) => {
      input?.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      );
      await el.updateComplete;
      const id = input?.getAttribute('aria-activedescendant');
      return id ? el.shadowRoot?.getElementById(id)?.textContent?.trim() : null;
    };
    expect(await press('PageDown')).toContain('Germany');
    expect(await press('PageDown')).toContain('Japan');
    expect(await press('PageUp')).toContain('Germany');
    expect(el.jumpGroup(-1)).toBe(false);
  });
});

describe('MULT-A06-F24 grouped long lists', () => {
  it('computes group offsets and scrolls to a group', async () => {
    const el = await make((e) => {
      e.valueField = 'value';
      e.textField = 'label';
      e.groupBy = 'g';
      e.itemHeight = 10;
      e.groupHeaderHeight = 4;
      e.options = [
        { value: 1, label: 'A1', g: 'a' },
        { value: 2, label: 'A2', g: 'a' },
        { value: 3, label: 'B1', g: 'b' },
      ];
    });
    el.show();
    await el.updateComplete;
    expect([...el.groupOffsets()]).toEqual([
      ['a', 0],
      ['b', 24],
    ]);
    expect(el.scrollToGroup('b')).toBe(true);
    expect(el.scrollToGroup('zzz')).toBe(false);
  });
});

describe('MULT-A15-F15 cross-field validation', () => {
  it('re-runs validators when siblings or validateDeps change', async () => {
    const el = await make((e) => {
      e.options = ['a', 'b'];
      e.value = ['a', 'b'];
      e.siblings = { max: 2 };
      e.validators = [
        (values, ctx) =>
          values.length > Number(ctx.siblings['max'])
            ? { key: 'cap', message: 'too many' }
            : null,
      ];
    });
    expect(el.errors).toHaveLength(0);
    el.siblings = { max: 1 };
    el.validateDeps = [1];
    await el.updateComplete;
    expect(el.errors.map((x) => x.key)).toEqual(['cap']);
    expect(el.hasAttribute('data-invalid')).toBe(true);
    el.siblings = { max: 5 };
    el.revalidate();
    expect(el.hasAttribute('data-invalid')).toBe(false);
  });
});

describe('MULT-A10-F20 unresolved chips', () => {
  const resolver = (ok: boolean) => (ids: readonly unknown[]) =>
    ok
      ? Promise.resolve(
          ids
            .filter((i) => i === 'a')
            .map((i) => ({ value: i, label: 'Alpha' })),
        )
      : Promise.reject(new Error('down'));

  it('flags missing ids and keeps the label of found ones', async () => {
    const el = await make((e) => {
      e.resolveValues = resolver(true);
    });
    el.value = ['a', 'z'];
    await el.updateComplete;
    await el.retryResolve();
    await el.updateComplete;
    expect([...el.unresolved]).toEqual([['z', 'missing']]);
    expect(el.shadowRoot?.querySelectorAll('[data-unresolved]').length).toBe(1);
  });

  it('drops missing ids with the drop strategy', async () => {
    const el = await make((e) => {
      e.resolveValues = resolver(true);
      e.unresolvedStrategy = 'drop';
    });
    el.value = ['a', 'z'];
    await el.updateComplete;
    await el.retryResolve();
    expect(el.value).toEqual(['a']);
  });

  it('marks all failed on a rejection and retries', async () => {
    const el = await make((e) => {
      e.resolveValues = resolver(false);
    });
    el.value = ['a'];
    await el.updateComplete;
    expect((await el.retryResolve()).get('a')).toBe('failed');
    el.resolveValues = resolver(true);
    expect((await el.retryResolve()).size).toBe(0);
  });
});

describe('MULT-A09-F25 variable-height virtualization', () => {
  it('uses the estimate and grows the total once a row is measured', async () => {
    const el = await make((e) => {
      e.options = Array.from({ length: 100 }, (_, i) => `Row ${i}`);
      e.virtualScroll = true;
      e.measureOptions = true;
      e.estimatedOptionHeight = 20;
      e.show();
    });
    await el.updateComplete;
    const total = () =>
      el.shadowRoot
        ?.querySelector<HTMLElement>('[part=spacer]')
        ?.style.getPropertyValue('block-size');
    expect(total()).toBe('2000px');
    el.measureOption(0, 60);
    await el.updateComplete;
    expect(total()).toBe('2040px');
  });
});

describe('MULT-A13-F13 touch reorder', () => {
  it('maps a pointer x to the chip under it, clamped', () => {
    const spans = [
      { left: 0, right: 10 },
      { left: 12, right: 22 },
      { left: 24, right: 34 },
    ];
    expect(multiSelectTouchTarget(spans, 15)).toBe(1);
    expect(multiSelectTouchTarget(spans, -5)).toBe(0);
    expect(multiSelectTouchTarget(spans, 99)).toBe(2);
    expect(multiSelectTouchTarget([], 3)).toBe(-1);
  });

  it('lifts a tag and restores on cancel', async () => {
    const el = await make((e) => {
      e.options = ['a', 'b', 'c'];
      e.value = ['a', 'b', 'c'];
      e.reorderable = true;
    });
    expect(el.liftTag(0)).toBe(true);
    expect(el.touchLifted).toBe(0);
    el.dropLifted(undefined, false);
    expect(el.touchLifted).toBe(-1);
    expect(el.value).toEqual(['a', 'b', 'c']);
  });
});

describe('MULT-A11 large data', () => {
  it('tests selected membership, order and load-more', async () => {
    const el = await make((e) => {
      e.options = ['a', 'b', 'c', 'd'];
      e.value = ['c', 'a'];
      e.selectionOrder = 'option';
      e.hasMore = true;
      e.loadThreshold = 1;
      e.totalCount = 100;
    });
    expect(el.isSelected('a')).toBe(true);
    expect(el.isSelected('b')).toBe(false);
    expect(el.orderedValue()).toEqual(['a', 'c']);
    const seen: number[] = [];
    el.addEventListener('war-load-more', (ev) =>
      seen.push((ev as CustomEvent<{ offset: number }>).detail.offset),
    );
    expect(el.checkLoadMore(0)).toBe(false);
    expect(el.checkLoadMore(2)).toBe(true);
    expect(el.checkLoadMore(3)).toBe(false);
    expect(seen).toEqual([4]);
  });

  it('evicts the least recent page and batches keys', () => {
    const gone: number[] = [];
    const cache = new MultiSelectPageCache(2, (p) => gone.push(p));
    cache.markLoaded(0);
    cache.markLoaded(1);
    cache.touch(0);
    expect(cache.markLoaded(2)).toEqual([1]);
    expect(cache.map(4)).toEqual(['loaded', 'evicted', 'loaded', 'idle']);
    expect(multiSelectPagesFor(95, 205, 100)).toEqual([0, 1, 2]);
    expect(multiSelectBatches([1, 2, 3, 4, 5], 2)).toEqual([
      [1, 2],
      [3, 4],
      [5],
    ]);
    expect(multiSelectQueryAllowed('a', 2)).toBe(false);
    expect(multiSelectAnchorIndex(['a', 'b'], ['x', 'a', 'b'], 1)).toBe(2);
  });

  it('filters in slices and reports perf budgets', async () => {
    const hits = await multiSelectFilterChunked(
      ['ab', 'cd', 'ba'],
      'b',
      1,
      () => Promise.resolve(),
    );
    expect(hits).toEqual([0, 2]);
    const r = multiSelectPerfReport([{ step: 'open', ms: 40 }], { open: 30 });
    expect(r[0]?.ok).toBe(false);
  });
});

describe('MULT-A16 states', () => {
  it('reflects filled, focused and the resolved state', async () => {
    const el = await make((e) => {
      e.options = ['a', 'b'];
      e.helperText = 'Pick some';
      e.prefixText = '#';
      e.suffixText = 'items';
      e.labelPlacement = 'floating';
      e.label = 'Tags';
      e.defaultValue = ['a'];
    });
    expect(el.getAttribute('data-state')).toBe('default');
    expect(
      el.shadowRoot?.querySelector('[part=helper]')?.textContent?.trim(),
    ).toBe('Pick some');
    expect(el.shadowRoot?.querySelector('[part=prefix]')).not.toBeNull();
    expect(el.shadowRoot?.querySelector('[part=suffix]')).not.toBeNull();
    el.value = ['b'];
    await el.updateComplete;
    expect(el.hasAttribute('data-filled')).toBe(true);
    expect(el.getAttribute('data-state')).toBe('filled');
    el.disabled = true;
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('disabled');
    el.resetToDefault();
    expect(el.value).toEqual(['a']);
  });
});

describe('MULT-A17 theming', () => {
  it('applies slot classes, styles and data attributes', async () => {
    const el = await make((e) => {
      e.options = ['a', 'b'];
      e.value = ['a'];
      e.classNames = {
        tag: (s) => `tag-${s.index}`,
        control: 'ctl',
      };
      e.slotStyles = { control: { '--war-multiselect-control-bg': 'inherit' } };
    });
    await el.updateComplete;
    const base = el.shadowRoot?.querySelector<HTMLElement>('[part~=base]');
    expect(base?.classList.contains('ctl')).toBe(true);
    expect(base?.style.getPropertyValue('--war-multiselect-control-bg')).toBe(
      'inherit',
    );
    expect(
      el.shadowRoot?.querySelector('[part~=chip]')?.classList.contains('tag-0'),
    ).toBe(true);
    el.show();
    await el.updateComplete;
    expect(el.hasAttribute('data-open')).toBe(true);
    expect(el.headlessState().options.length).toBe(2);
  });

  it('computes WCAG contrast and theme css', () => {
    expect(multiSelectContrast([0, 0, 0], [255, 255, 255])).toBe(21);
    expect(multiSelectContrast([255, 255, 255], [255, 255, 255])).toBe(1);
    expect(multiSelectThemeCss('[data-war-theme=x]', { '--a': '1' })).toContain(
      '--a: 1;',
    );
    expect(multiSelectMissingTokens({}).length).toBeGreaterThan(5);
  });
});

describe('MULT-A18/A19 events and text', () => {
  it('batches edits into one change and can update silently', async () => {
    const el = await make((e) => {
      e.options = ['a', 'b', 'c'];
    });
    const seen: unknown[] = [];
    el.addEventListener('war-change', (ev) =>
      seen.push((ev as CustomEvent).detail),
    );
    el.batch(() => {
      el.selectRange(0, 1);
    });
    expect(seen.length).toBe(1);
    expect((seen[0] as { batched: boolean }).batched).toBe(true);
    el.setValueSilently(['c']);
    expect(seen.length).toBe(1);
    expect(el.value).toEqual(['c']);
  });

  it('cancels open and confirms changes asynchronously', async () => {
    const el = await make((e) => {
      e.options = ['a', 'b'];
    });
    el.addEventListener('war-before-open', (ev) => ev.preventDefault());
    el.show();
    await el.updateComplete;
    expect(el.hasAttribute('data-open')).toBe(false);
    expect(await el.requestChange(['a'], () => Promise.resolve(false))).toBe(
      false,
    );
    expect(el.value).toEqual([]);
    expect(await el.requestChange(['a'], () => Promise.resolve(true))).toBe(
      true,
    );
    expect(el.value).toEqual(['a']);
  });

  it('wraps labels in bdi, fills message params and wraps events', async () => {
    const el = await make((e) => {
      e.options = ['a'];
      e.value = ['a'];
      e.unifiedEvents = true;
      e.messages = { x: 'Hi {name}' };
    });
    expect(
      el.shadowRoot?.querySelector('[part=chip-label] bdi'),
    ).not.toBeNull();
    expect(el.message('x', 'no', { name: 'Ana' })).toBe('Hi Ana');
    const types: string[] = [];
    el.addEventListener('war-event', (ev) =>
      types.push((ev as CustomEvent<{ type: string }>).detail.type),
    );
    el.announceText('hello');
    expect(types).toContain('war-announce');
  });
});

describe('MULT-A20 programmatic API', () => {
  it('round-trips state, persistence and url codecs', async () => {
    const el = await make((e) => {
      e.options = ['a', 'b', 'c'];
      e.value = ['a', 'b'];
      e.persistence = {
        adapter: multiSelectMemoryStorage(),
        key: 'k',
        fields: ['value'],
      };
    });
    const snap = el.getState({ include: ['value'] });
    expect(snap.value).toEqual(['a', 'b']);
    expect(snap.query).toBeUndefined();
    expect(el.persistNow()).toBe(true);
    const twin = await make((e) => {
      e.options = ['a', 'b', 'c'];
      e.persistence = el.persistence;
    });
    expect(twin.restorePersisted()).toBe(true);
    expect(twin.value).toEqual(['a', 'b']);
    el.clearPersisted();
    expect(twin.restorePersisted()).toBe(false);
    for (const codec of ['csv', 'json', 'base64'] as const)
      expect(
        multiSelectUrlDecode(multiSelectUrlEncode(['x y', 'z'], codec), codec),
      ).toEqual(['x y', 'z']);
    el.fromUrlParam('b,zzz');
    expect(el.value).toEqual(['b']);
  });

  it('moves the active option over disabled ones and subscribes to slices', async () => {
    const el = await make((e) => {
      e.options = [
        { value: 'a', label: 'a' },
        { value: 'b', label: 'b', disabled: true },
        { value: 'c', label: 'c' },
      ];
      e.valueField = 'value';
      e.textField = 'label';
      e.disabledField = 'disabled';
      e.loop = true;
    });
    el.show();
    await el.updateComplete;
    el.setActiveOption('a');
    expect(el.moveActive(1)).toBe(2);
    expect(el.moveActive(1)).toBe(0);
    const seen: number[] = [];
    el.subscribe(
      (n: number) => seen.push(n),
      (s) => s.count,
    );
    el.value = ['a'];
    await el.updateComplete;
    expect(seen).toEqual([1]);
  });

  it('runs the headless machine with guards and shared views', () => {
    const m = createMultiSelectMachine({ maxSelected: 1 });
    let renders = 0;
    m.connect(() => renders++);
    m.send('FOCUS');
    m.send('OPEN');
    m.send('SELECT');
    m.send('SELECT');
    expect(m.getSnapshot().context.selected).toBe(1);
    m.extend({ actions: { close: () => m.send('CLOSE') }, on: { SELECT: [] } });
    expect(m.getSnapshot().state).toBe('open');
    expect(renders).toBe(3);
    expect(
      multiSelectMigrate({ schemaVersion: 1, value: ['a'] }, 2, (_f, s) => ({
        ...s,
        schemaVersion: 2,
      })).schemaVersion,
    ).toBe(2);
  });
});

describe('MULT-A21 adapters', () => {
  it('mounts through the factory and names options per adapter', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const seen: unknown[] = [];
    const h = createMultiSelect(host, {
      items: ['a', 'b'],
      value: ['a'],
      onChange: (v) => seen.push(v),
    });
    await (h.element as WarMultiSelect).updateComplete;
    expect(h.getValue()).toEqual(['a']);
    h.destroy();
    expect(host.children.length).toBe(0);
    expect(multiSelectAdapterNames('maxSelected')).toEqual({
      core: 'maxSelected',
      webComponent: 'max-selected',
      react: 'maxSelected',
      angular: '[maxSelected]',
      blazor: 'MaxSelected',
    });
    expect(multiSelectAdapterNames('change', 'event').react).toBe('onChange');
    expect(multiSelectParityMatrix(['a'], ['b']).length).toBe(2);
  });

  it('reflects hydrated and emits opened/closed', async () => {
    const el = await make((e) => {
      e.options = ['a'];
    });
    const seen: string[] = [];
    el.addEventListener('war-opened', () => seen.push('o'));
    el.addEventListener('war-closed', () => seen.push('c'));
    el.show();
    el.hide();
    await el.updateComplete;
    expect(seen).toEqual(['o', 'c']);
    expect(el.hasAttribute('hydrated')).toBe(true);
  });
});

describe('MULT-A22 performance', () => {
  it('coalesces changes, emits per item and records marks', async () => {
    const el = await make((e) => {
      e.options = ['a', 'b', 'c'];
      e.coalesceChanges = true;
      e.changeThrottleMs = 5;
      e.emitPerItemEvents = true;
      e.perfMarks = true;
    });
    const seen: { added: unknown[]; coalesced?: boolean }[] = [];
    el.addEventListener('war-change', (ev) =>
      seen.push(
        (ev as CustomEvent<{ added: unknown[]; coalesced?: boolean }>).detail,
      ),
    );
    let adds = 0;
    el.addEventListener('war-tag-add', () => adds++);
    el.value = ['a'];
    el.value = ['a', 'b'];
    await new Promise((r) => setTimeout(r, 30));
    expect(adds).toBe(2);
    expect(seen.length).toBe(1);
    expect(seen[0]?.added).toEqual(['a', 'b']);
    expect(el.perfEntries().length).toBeGreaterThan(0);
    el.clearPerfMarks();
    expect(el.perfEntries().length).toBe(0);
  });

  it('loads modules once and reports advisories and budgets', async () => {
    let loads = 0;
    const el = await make((e) => {
      e.options = Array.from({ length: 1500 }, (_, i) => `o${i}`);
      e.devWarnings = true;
      e.modules = {
        virtual: () => {
          loads++;
          return Promise.resolve(1);
        },
      };
    });
    await el.loadModule('virtual');
    await el.loadModule('virtual');
    expect(loads).toBe(1);
    expect(el.advisories().map((a) => a.code)).toContain('PERF_NO_VIRTUAL');
    expect(multiSelectBudgetCheck({ core: 10 }, undefined)[0]?.status).toBe(
      'pending',
    );
    expect(multiSelectBudgetCheck({ core: 10 }, { core: 12 })[0]?.status).toBe(
      'fail',
    );
  });

  it('runs and compares benchmarks', async () => {
    let t = 0;
    const clock = () => (t += 10);
    const env = { userAgent: 'x', cores: 1 };
    const base = await multiSelectBenchRun(
      [{ name: 'open', run: () => undefined }],
      3,
      clock,
      env,
    );
    const slow = {
      ...base,
      results: base.results.map((r) => ({ ...r, medianMs: r.medianMs * 2 })),
    };
    const cmp = multiSelectBenchCompare(base, slow, 20);
    expect(cmp.pass).toBe(false);
    expect(cmp.deltas[0]?.status).toBe('regression');
    expect(multiSelectBenchCompare(base, base, 20).pass).toBe(true);
    expect(multiSelectLeakProbe(() => ({}), 5).iterations).toBe(5);
  });
});

describe('MULT-A23 mobile', () => {
  it('flips mobile mode, resolves panel mode and shows the native select', async () => {
    const el = await make((e) => {
      e.options = ['a', 'b', 'c'];
      e.mobileBreakpoint = 600;
      e.nativeFallback = 'mobile';
      e.fullscreenThreshold = 2;
    });
    const modes: boolean[] = [];
    el.addEventListener('war-mobile-mode-change', (ev) =>
      modes.push((ev as CustomEvent<{ mobile: boolean }>).detail.mobile),
    );
    expect(el.updateViewport(1000)).toBe(false);
    expect(el.panelModeResolved).toBe('dropdown');
    expect(el.updateViewport(400)).toBe(true);
    expect(modes).toEqual([true]);
    expect(el.panelModeResolved).toBe('fullscreen');
    await el.updateComplete;
    const select = el.shadowRoot?.querySelector('select[part=native]');
    expect(select).not.toBeNull();
    expect(el.nativeUnsupportedFeatures()).toEqual([]);
    el.maxSelected = 2;
    expect(el.nativeUnsupportedFeatures()).toEqual(['maxSelected']);
  });

  it('decides autofocus, snap, keyboard inset, placeholders and taps', () => {
    expect(multiSelectShouldAutofocus('auto', 5, 20, true)).toBe(false);
    expect(multiSelectShouldAutofocus('auto', 50, 20, true)).toBe(true);
    expect(multiSelectNearestSnap([0.5, 0.95], 0.8)).toBe(1);
    expect(multiSelectKeyboardInset(800, 500)).toBe(300);
    expect(multiSelectPlaceholderFor(100, 'Long text', 'Pick', 200)).toBe(
      'Pick',
    );
    expect(multiSelectIsTap(2, 3, 10)).toBe(true);
    expect(
      multiSelectResolvePanelMode({
        mode: 'auto',
        mobileMode: 'sheet',
        mobile: false,
        optionCount: 5,
        fullscreenThreshold: 100,
        modality: 'touch',
        modalityAware: true,
      }),
    ).toBe('sheet');
  });
});

describe('MULT-A24 security and robustness', () => {
  it('sanitizes html, repairs options and drops hostile keys', () => {
    const dirty =
      '<b onclick="x()">ok</b><script>bad()</script><a href="javascript:alert(1)">l</a><img src=x onerror=y>';
    const strict = multiSelectSanitizeHtml(dirty);
    expect(strict).toBe('<b>ok</b>l');
    const moderate = multiSelectSanitizeHtml(
      '<a href="javascript:alert(1)" title="t">l</a><a href="https://x.test">m</a>',
      MULTI_SELECT_MODERATE_POLICY,
    );
    expect(moderate).not.toContain('javascript');
    expect(moderate).toContain('https://x.test');
    expect(multiSelectCleanOptions(null).warnings[0]?.code).toBe(
      'OPTIONS_MISSING',
    );
    expect(multiSelectCleanOptions(new Set(['a', null])).options).toEqual([
      'a',
    ]);
    const merged = multiSelectSafeAssign(
      {},
      JSON.parse('{"__proto__": {"polluted": true}, "ok": 1}'),
    );
    expect(merged.dropped).toEqual(['__proto__']);
    expect(({} as { polluted?: boolean }).polluted).toBeUndefined();
    expect(multiSelectLabelOf({ value: 7 }, 'label', 'value')).toBe('7');
    expect(multiSelectLabelOf({ value: 7 }, 'label', 'skip')).toBeUndefined();
  });

  it('limits, parses paste and isolates callbacks', async () => {
    expect(multiSelectClamp('abcdef', 3)).toEqual({ text: 'abc', cut: true });
    expect(multiSelectParsePaste('a, b;​ c,<b>d</b>,a', ',;', 3)).toEqual({
      tokens: ['a', 'b', 'c'],
      truncated: true,
    });
    const d = new MultiSelectDedupe(50, () => 0);
    expect(d.accept('x')).toBe(true);
    expect(d.accept('x')).toBe(false);
    await expect(
      multiSelectWithTimeout(new Promise(() => undefined), 5),
    ).rejects.toThrow('timeout');
    const seen: string[] = [];
    const out = multiSelectSafeCall(
      'f',
      () => {
        throw new Error('x');
      },
      'fallback',
      (n) => seen.push(n),
    );
    expect(out).toBe('fallback');
    expect(seen).toEqual(['f']);
    expect(multiSelectValidateResponse('<html>').warnings[0]?.code).toBe(
      'RESPONSE_SHAPE',
    );
    expect(multiSelectSanitizeText('a​b\u0007c')).toBe('abc');
  });

  it('audits, checks created text and reports callback errors once', async () => {
    const el = await make((e) => {
      e.options = ['a'];
      e.renderMode = 'html';
      e.diagnostics = true;
      e.errorReporting = 'once';
      e.validateCreate = (t) => (t.length > 3 ? false : t.toUpperCase());
    });
    expect(el.auditConfig().map((f) => f.code)).toContain('HTML_NO_SANITIZER');
    expect(el.checkCreate('ab')).toBe('AB');
    expect(el.checkCreate('toolong')).toBeUndefined();
    let reports = 0;
    el.addEventListener('war-callback-error', () => reports++);
    const boom = (): string => {
      throw new Error('x');
    };
    el.guarded('t', boom, '');
    el.guarded('t', boom, '');
    expect(reports).toBe(1);
    expect(el.acceptAction('k', true)).toBe(false);
    expect(el.cleanOptions({ a: 'A' }).length).toBe(1);
  });
});

describe('MULT-A25 quality', () => {
  it('exports tables, audits structure and logs announcements', async () => {
    const el = await make((e) => {
      e.options = ['a', 'b'];
      e.label = 'Letters';
      e.maxSelected = 2;
      e.allowCreate = true;
    });
    const table = el.exportTransitionTable();
    expect(table.events).toContain('LIMIT_REACHED');
    expect(table.events).toContain('CREATE');
    expect(el.runA11yAudit()).toEqual([]);
    el.announceText('Hello');
    await el.updateComplete;
    expect(el.announcementLog.entries.map((e) => e.text)).toContain('Hello');
    expect(el.conformance().every((c) => c.ok)).toBe(true);
    expect(el.applyCatalogState('disabled')).toBe(true);
    expect(el.pseudo('Hi')).toBe('[Hí~]');
    expect(el.selfCheck().length).toBeGreaterThan(3);
    expect(el.getFocusedPart()).toBeUndefined();
  });
});

describe('MULT-A26 developer experience', () => {
  it('builds snippets, permalinks, conversions and warnings', async () => {
    const el = await make((e) => {
      e.options = ['a', 'b'];
      e.value = ['a'];
      e.label = 'L';
    });
    expect(el.snippet('react')).toContain('<WarMultiSelect');
    expect(el.snippet('blazor')).toContain('@bind-Value');
    const link = el.permalink();
    el.value = [];
    await el.updateComplete;
    expect(el.applyPermalink(link)).toBe(true);
    expect(el.value).toEqual(['a']);
    expect(el.applyPermalink('v9.nonsense')).toBe(false);
    expect(multiSelectPermalinkDecode('v1.@@@')).toBeUndefined();
    expect(el.apiReference().props).toContain('options');
    expect(el.keyboardTable().length).toBeGreaterThan(4);
    expect(el.ariaState().input?.role).toBe('combobox');
    expect(
      el.convertConfig({ isClearable: true, isMulti: true, weird: 1 }),
    ).toEqual({ props: { clearable: true }, unmapped: ['weird'] });
    expect(el.deprecationsIn({ maxTags: 3 })[0]?.replacement).toBe(
      'maxTagCount',
    );
    expect(el.diagnoseConfig(true, true).map((w) => w.code)).toEqual([
      'WMS003',
    ]);
    const native = multiSelectFromNativeSelect(
      '<select name="x" required multiple><option value="1" selected>One</option><option value="2">Two</option></select>',
    );
    expect(native).toEqual({
      name: 'x',
      required: true,
      options: [
        { value: '1', label: 'One' },
        { value: '2', label: 'Two' },
      ],
      value: ['1'],
    });
    expect(Object.keys(multiSelectExportFiles('react', 'x', 'pnpm'))).toContain(
      'src/App.tsx',
    );
  });
});

function openIt(e: WarMultiSelect): void {
  (e as unknown as { open: boolean }).open = true;
}

describe('MULT closing renderers', () => {
  it('renders sanitized html labels when a sanitizer is set', async () => {
    const el = await make((e) => {
      e.options = [{ value: 'a', label: '<b>Bold</b><script>x()</script>' }];
      e.textField = 'label';
      e.renderMode = 'html';
      e.sanitizer = (h) => h;
      openIt(e);
    });
    const label = el.shadowRoot?.querySelector('[part=option-label]');
    expect(label?.querySelector('b')?.textContent).toBe('Bold');
    expect(label?.querySelector('script')).toBeNull();
  });

  it('indents tree rows and renders cascading columns', async () => {
    const el = await make((e) => {
      e.options = ['p', 'c'];
      e.treeData = [
        { id: 'p', label: 'P', children: [{ id: 'c', label: 'C' }] },
      ];
      openIt(e);
    });
    const opts = el.shadowRoot?.querySelectorAll<HTMLElement>('[part~=option]');
    expect(opts?.[1]?.getAttribute('style')).toContain('padding-inline-start');
    el.panelLayout = 'columns';
    await el.updateComplete;
    expect(el.shadowRoot?.querySelectorAll('[part=column]').length).toBe(1);
    el.shadowRoot?.querySelector<HTMLElement>('[part~=column-node]')?.click();
    await el.updateComplete;
    expect(el.shadowRoot?.querySelectorAll('[part=column]').length).toBe(2);
  });

  it('virtualizes grouped lists', async () => {
    const el = await make((e) => {
      e.options = Array.from({ length: 200 }, (_, i) => ({
        value: i,
        label: `o${i}`,
        group: `g${i % 4}`,
      }));
      e.groupBy = (o) => (o as { group: string }).group;
      e.virtualScroll = true;
      openIt(e);
    });
    await el.updateComplete;
    const count = el.shadowRoot?.querySelectorAll('[part~=option]').length ?? 0;
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThan(60);
    expect(el.scrollToGroup('g1')).toBe(true);
  });
});
