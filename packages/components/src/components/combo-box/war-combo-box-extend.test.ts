import { afterEach, expect, it } from 'vitest';
import './war-combo-box.js';
import type { WarComboBox } from './war-combo-box.js';
import {
  composeMiddleware,
  defineWarComboBoxPlugin,
  groupCollapse,
  recentSelections,
  type MiddlewareContext,
  type WarComboBoxMiddleware,
} from './combo-extend.js';

afterEach(() => document.body.replaceChildren());

async function make(setup: (b: WarComboBox) => void): Promise<WarComboBox> {
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.options = ['Apple', 'Banana', 'Cherry', 'Date'];
  setup(box);
  document.body.append(box);
  await box.updateComplete;
  box.show();
  await box.updateComplete;
  return box;
}

const options = (b: WarComboBox) =>
  [...b.shadowRoot!.querySelectorAll('[role=option]')].map((o) =>
    o.textContent.trim(),
  );

async function press(b: WarComboBox, key: string): Promise<void> {
  b.shadowRoot!.querySelector('input')!.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
  );
  await b.updateComplete;
}

it('COMB-A12-F15 a state reducer keeps the popup open after a selection', async () => {
  const seen: string[] = [];
  const box = await make((b) => {
    b.multiple = true;
    b.stateReducer = (_state, action) => {
      seen.push(action.type);
      return action.type === 'select' ? { open: true } : {};
    };
  });
  box.shadowRoot!.querySelectorAll<HTMLElement>('[role=option]')[1]!.click();
  await box.updateComplete;
  expect(box.selectedValues).toEqual(['Banana']);
  expect(
    box.shadowRoot!.querySelector('[part=listbox]')!.hasAttribute('hidden'),
  ).toBe(false);
  expect(seen).toContain('select');
});

it('COMB-A12-F15 a state reducer can prevent highlight wrap and keep the query', async () => {
  const box = await make((b) => {
    b.stateReducer = (state, action) =>
      action.type === 'highlight' &&
      state.highlightedIndex === 3 &&
      action.changes.highlightedIndex === 0
        ? { highlightedIndex: 3 }
        : {};
  });
  for (let i = 0; i < 6; i += 1) await press(box, 'ArrowDown');
  expect(
    box.shadowRoot!.querySelector('[part~=option-active]')!.textContent,
  ).toContain('Date');
});

it('COMB-A12-F17 middleware compose in order, transform results and short-circuit', () => {
  const order: string[] = [];
  const a: WarComboBoxMiddleware = (_c, next) => {
    order.push('a');
    next();
    order.push('a-after');
  };
  const b: WarComboBoxMiddleware = (c, next) => {
    order.push('b');
    if (c.input === 'stop') return;
    next();
  };
  const ctx = {
    operation: 'select',
    input: 'x',
    result: undefined,
    stopped: false,
  } as MiddlewareContext;
  composeMiddleware([a, b])(ctx, () => order.push('last'));
  expect(order).toEqual(['a', 'b', 'last', 'a-after']);
  const blocked = { ...ctx, input: 'stop' };
  composeMiddleware([b])(blocked, () => order.push('never'));
  expect(blocked.stopped).toBe(true);
  expect(order).not.toContain('never');
});

it('COMB-A12-F17 pinFavorites reorders results and blockProfanity stops a selection', async () => {
  const pin: WarComboBoxMiddleware = (c, next) => {
    next();
    if (c.operation === 'filter')
      c.result = [...(c.result as { label: string }[])].sort(
        (x, y) => Number(y.label === 'Date') - Number(x.label === 'Date'),
      );
  };
  const block: WarComboBoxMiddleware = (c, next) => {
    if (
      c.operation === 'select' &&
      (c.input as { label: string }).label === 'Cherry'
    )
      return;
    next();
  };
  const box = await make((b) => {
    b.middleware = [pin, block];
  });
  expect(options(box)[0]).toBe('Date');
  const cherry = [
    ...box.shadowRoot!.querySelectorAll<HTMLElement>('[role=option]'),
  ].find((o) => o.textContent.includes('Cherry'))!;
  cherry.click();
  await box.updateComplete;
  expect(box.selectedValue).toBeNull();
  box.shadowRoot!.querySelectorAll<HTMLElement>('[role=option]')[1]!.click();
  await box.updateComplete;
  expect(box.selectedValue).toBe('Apple');
});

it('COMB-A12-F18 plugins install and tear down, and the reference plugins work', async () => {
  const log: string[] = [];
  const probe = defineWarComboBoxPlugin({
    name: 'probe',
    version: '1.2.3',
    setup: () => {
      log.push('setup');
      return () => log.push('off');
    },
    teardown: () => log.push('teardown'),
  });
  expect(() =>
    defineWarComboBoxPlugin({ name: '', version: '1.0.0' }),
  ).toThrow();
  expect(() =>
    defineWarComboBoxPlugin({ name: 'x', version: 'one' }),
  ).toThrow();
  const box = await make((b) => {
    b.plugins = [probe, recentSelections({ max: 2 }), groupCollapse()];
  });
  expect(log).toEqual(['setup']);
  expect(box.inspect().plugins.map((p) => p.name)).toEqual([
    'probe',
    'recentSelections',
    'groupCollapse',
  ]);
  box.shadowRoot!.querySelectorAll<HTMLElement>('[role=option]')[2]!.click();
  await box.updateComplete;
  box.show();
  await box.updateComplete;
  const groups = [
    ...box.shadowRoot!.querySelectorAll('[part=group-label]'),
  ].map((g) => g.textContent.replace(/\s+/g, ' ').trim());
  expect(groups.join(' ')).toContain('Recent');
  box.plugins = [];
  await box.updateComplete;
  expect(log).toEqual(['setup', 'off', 'teardown']);
  expect(box.groupBy).toBeUndefined();
});

it('COMB-A12-F20 devtools record events, reducer diffs and middleware traces locally', async () => {
  const box = await make((b) => {
    b.devtools = true;
    b.debugLabel = 'demo';
    b.multiple = true;
    b.stateReducer = () => ({});
    b.middleware = [(_c, next) => next()];
  });
  box.shadowRoot!.querySelectorAll<HTMLElement>('[role=option]')[0]!.click();
  await box.updateComplete;
  const info = box.inspect();
  expect(info.label).toBe('demo');
  expect(info.events.length).toBeGreaterThan(0);
  expect(info.reducer.length).toBeGreaterThan(0);
  expect(info.middleware.length).toBeGreaterThan(0);
  expect(
    (JSON.parse(box.exportTrace()) as { entries: unknown[] }).entries.length,
  ).toBeGreaterThan(0);
  box.recordDebug(false);
  const count = box.inspect().events.length;
  box.shadowRoot!.querySelectorAll<HTMLElement>('[role=option]')[1]!.click();
  await box.updateComplete;
  expect(box.inspect().events.length).toBe(count);
  expect(box.restoreSnapshot(0)).toBe(true);
  expect(box.restoreSnapshot(999)).toBe(false);
});

it('COMB-A11-F19 destroy releases plugins, caches and emits war-destroy', async () => {
  const log: string[] = [];
  const box = await make((b) => {
    b.memoizeFilter = true;
    b.plugins = [
      defineWarComboBoxPlugin({
        name: 'p',
        version: '1.0.0',
        setup: () => () => log.push('off'),
      }),
    ];
  });
  let destroyed = 0;
  box.addEventListener('war-destroy', () => (destroyed += 1));
  const input = box.shadowRoot!.querySelector('input')!;
  input.value = 'a';
  input.dispatchEvent(new InputEvent('input'));
  await box.updateComplete;
  expect(box.filterStats.cacheSize).toBeGreaterThan(0);
  box.clearCaches();
  expect(box.filterStats.cacheSize).toBe(0);
  box.destroy();
  expect(log).toEqual(['off']);
  expect(destroyed).toBe(1);
  expect(box.inspect().plugins).toEqual([]);
});
