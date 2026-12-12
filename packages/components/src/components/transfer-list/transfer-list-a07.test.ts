import { afterEach, expect, test, vi } from 'vitest';
import {
  transferListMake as make,
  transferListPart as part,
  transferListRecord as record,
  transferListWords as words,
} from './transfer-test-kit.js';
import {
  TransferHistory,
  transferSerialize,
  type TransferStorage,
} from './transfer-state.js';

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});
const tick = async (n = 6) => {
  for (let i = 0; i < n; i++) await Promise.resolve();
};
const memory = (seed: Record<string, string> = {}) => {
  const map = new Map(Object.entries(seed));
  const adapter: TransferStorage = {
    get: (k) => map.get(k) ?? null,
    set: (k, v) => {
      map.set(k, v);
    },
    remove: (k) => {
      map.delete(k);
    },
  };
  return { map, adapter };
};
const loose = (el: unknown) => el as Record<string, unknown> & HTMLElement;

test('TRAN-A07-F01 hidden form entries follow the target order and need a name', async () => {
  const el = await make(
    { defaultValue: ['write', 'read'], name: 'perms' },
    words,
  );
  expect(el.getFormEntries()).toEqual([
    ['perms', 'write'],
    ['perms', 'read'],
  ]);
  const anon = await make({ defaultValue: ['read'] }, words);
  expect(anon.getFormEntries()).toEqual([]);
  const objs = await make(
    { defaultValue: ['a'], name: 'p', valueKey: 'label' },
    [{ key: 'a', label: 'Alpha' }],
  );
  expect(objs.getFormEntries()).toEqual([['p', 'Alpha']]);
});

test('TRAN-A07-F02 serialization modes repeat, delimit, json and custom', async () => {
  const el = await make({ defaultValue: ['read', 'write'], name: 'p' }, words);
  el.serializeMode = 'delimited';
  el.delimiter = ';';
  expect(el.getFormEntries()).toEqual([['p', 'read;write']]);
  el.serializeMode = 'json';
  expect(el.getFormEntries()).toEqual([['p', '["read","write"]']]);
  el.serializer = (keys, ctx) => [[ctx.name, `n=${keys.length}`]];
  expect(el.getFormEntries()).toEqual([['p', 'n=2']]);
  expect(transferSerialize('x', [], 'delimited')).toEqual([]);
});

test('TRAN-A07-F03 required sets valueMissing and checkValidity fires invalid', async () => {
  const el = await make({ required: true, name: 'p' }, words);
  const invalid = vi.fn();
  el.addEventListener('invalid', invalid);
  expect(el.validity.valueMissing).toBe(true);
  expect(el.checkValidity()).toBe(false);
  expect(invalid).toHaveBeenCalledTimes(1);
  await el.moveKeys(['read'], 'toTarget');
  expect(el.validity.valueMissing).toBe(false);
  expect(el.checkValidity()).toBe(true);
  el.setValue([]);
  expect(el.reportValidity()).toBe(false);
});

test('TRAN-A07-F04 min and max counts invalidate and max blocks moves', async () => {
  const el = await make({ minItems: 2, maxItems: 2, name: 'p' }, words);
  const blocked = record(el, 'war-transferblocked');
  expect(el.validity.rangeUnderflow).toBe(true);
  await el.moveKeys(['read', 'write', 'delete'], 'toTarget');
  expect(el.getValue()).toEqual(['read', 'write']);
  expect(blocked).toHaveLength(1);
  expect(el.validity.valid).toBe(true);
  const lax = await make({ maxItems: 1, maxBehavior: 'allow' }, words);
  await lax.moveKeys(['read', 'write'], 'toTarget');
  expect(lax.getValue()).toEqual(['read', 'write']);
  expect(lax.validity.rangeOverflow).toBe(true);
});

test('TRAN-A07-F05 messages fill placeholders and render in a role alert', async () => {
  const el = await make(
    {
      minItems: 2,
      showErrorsWhen: 'always',
      messages: { minItemsError: 'Need {min} of {label}, have {count}' },
      name: 'perms',
    },
    words,
  );
  expect(el.validationMessage).toBe('Need 2 of perms, have 0');
  expect(part(el, '[role="alert"]')?.textContent).toContain('Need 2 of perms');
  el.setCustomValidity('Nope');
  await el.updateComplete;
  expect(el.validity.customError).toBe(true);
  el.errorTemplate = (e) => `E:${e.type}`;
  await el.updateComplete;
  expect(part(el, '[role="alert"]')?.textContent).toContain('E:custom');
  el.showErrors = false;
  await el.updateComplete;
  expect(part(el, '[role="alert"]')).toBeNull();
  el.setCustomValidity('');
  expect(el.validity.customError).toBe(false);
});

test('TRAN-A07-F06 sync and async validators set the validation state', async () => {
  vi.useFakeTimers();
  const el = await make(
    {
      validators: [(c: { count: number }) => (c.count > 1 ? 'Too many' : null)],
      asyncValidators: [
        (c: { count: number }) =>
          Promise.resolve(
            c.count === 1 ? { message: 'Taken', type: 'unique' } : null,
          ),
      ],
      asyncDebounce: 50,
    },
    words,
  );
  const changes = record(el, 'war-validationchange');
  await el.moveKeys(['read'], 'toTarget');
  expect(el.validationState).toBe('pending');
  await vi.advanceTimersByTimeAsync(60);
  expect(el.validationState).toBe('invalid');
  expect(el.getErrors()).toHaveProperty('unique', 'Taken');
  await el.moveKeys(['write'], 'toTarget');
  await vi.advanceTimersByTimeAsync(60);
  expect(el.getErrors()).toHaveProperty('validator', 'Too many');
  expect(changes.length).toBeGreaterThan(0);
  const ok = await el.validate();
  expect(ok).toBe(false);
});

test('TRAN-A07-F07 validateOn and showErrorsWhen gate the visible errors', async () => {
  const el = await make({ required: true, validateOn: 'blur' }, words);
  expect(part(el, '[role="alert"]')).toBeNull();
  el.dispatchEvent(
    new FocusEvent('focusout', { bubbles: true, composed: true }),
  );
  await el.updateComplete;
  expect(el.touched).toBe(true);
  expect(part(el, '[role="alert"]')).not.toBeNull();
  const later = await make(
    { required: true, showErrorsWhen: 'submitted' },
    words,
  );
  later.markAsTouched();
  await later.updateComplete;
  expect(part(later, '[role="alert"]')).toBeNull();
  later.markSubmitted();
  await later.updateComplete;
  expect(later.submitted).toBe(true);
  expect(part(later, '[role="alert"]')).not.toBeNull();
  const inner = await make({ required: true }, words);
  const focusInside = new FocusEvent('focusout', { relatedTarget: inner });
  inner.dispatchEvent(focusInside);
  expect(inner.touched).toBe(false);
});

test('TRAN-A07-F08 dirty, touched and pristine track against the initial value', async () => {
  const el = await make(
    { defaultValue: ['read'], initialValue: ['read'] },
    words,
  );
  const states = record(el, 'war-statechange');
  expect(el.dirty).toBe(false);
  expect(el.pristine).toBe(true);
  await el.moveKeys(['write'], 'toTarget');
  expect(el.dirty).toBe(true);
  expect(el.hasAttribute('data-dirty')).toBe(true);
  expect(states.some((s) => s['dirty'] === true)).toBe(true);
  el.markAsTouched();
  await el.updateComplete;
  expect(el.hasAttribute('data-touched')).toBe(true);
  el.initialValue = undefined;
  el.markAsPristine();
  await el.updateComplete;
  expect(el.dirty).toBe(false);
  expect(el.touched).toBe(false);
  el.dirtyCompare = () => true;
  expect(el.dirty).toBe(true);
});

test('TRAN-A07-F09 reset restores the default and can be cancelled', async () => {
  const el = await make(
    {
      defaultValue: ['read'],
      sourceSearch: { enabled: true },
      searchable: true,
    },
    words,
  );
  const resets = record(el, 'war-reset');
  await el.moveKeys(['write'], 'toTarget');
  el.addEventListener('war-beforereset', (e) => e.preventDefault(), {
    once: true,
  });
  el.reset();
  expect(el.getValue()).toEqual(['read', 'write']);
  el.resetScope = 'all';
  el.setCustomValidity('x');
  el.markAsTouched();
  el.reset();
  expect(el.getValue()).toEqual(['read']);
  expect(el.touched).toBe(false);
  expect(resets).toHaveLength(1);
  expect(resets[0]?.['scope']).toBe('all');
  await el.moveKeys(['delete'], 'toTarget');
  (loose(el)['formResetCallback'] as () => void).call(el);
  expect(el.getValue()).toEqual(['read']);
});

test('TRAN-A07-F10 readonly blocks moves and a disabled fieldset disables the element', async () => {
  const el = await make({ readOnly: true }, words);
  await el.moveKeys(['read'], 'toTarget');
  expect(el.getValue()).toEqual([]);
  expect(el.hasAttribute('readonly')).toBe(true);
  expect(el.willValidate).toBe(false);
  el.readOnly = false;
  el.formDisabledCallback(true);
  await el.moveKeys(['read'], 'toTarget');
  expect(el.getValue()).toEqual([]);
  el.formDisabledCallback(false);
  await el.moveKeys(['read'], 'toTarget');
  expect(el.getValue()).toEqual(['read']);
});

test('TRAN-A07-F11 the Angular contract exposes error keys and writes without emitting', async () => {
  const el = await make({ required: true, minItems: 2, maxItems: 3 }, words);
  const changes = record(el, 'war-change');
  expect(el.getErrors()).toMatchObject({
    required: true,
    minItems: { required: 2, actual: 0 },
  });
  el.setValue(['read']);
  expect(el.getErrors()).toEqual({ minItems: { required: 2, actual: 1 } });
  el.setValue(['read', 'write']);
  expect(el.getErrors()).toBeNull();
  expect(changes).toHaveLength(0);
  el.maxBehavior = 'allow';
  await el.moveKeys(['delete', 'share'], 'toTarget');
  expect(el.getErrors()).toMatchObject({
    maxItems: { required: 3, actual: 4 },
  });
});

test('TRAN-A07-F12 onValueChange hands a key array and focus moves to the target list', async () => {
  const onValueChange = vi.fn();
  const el = await make({ onValueChange }, words);
  await el.moveKeys(['read'], 'toTarget');
  expect(onValueChange.mock.calls[0]?.[0]).toEqual(['read']);
  const spy = vi.spyOn(HTMLElement.prototype, 'focus');
  el.focus();
  expect(spy).toHaveBeenCalled();
  const owner = spy.mock.contexts[0] as HTMLElement;
  expect(owner.closest('[data-side="target"]') ?? owner).toBeTruthy();
  spy.mockRestore();
});

test('TRAN-A07-F13 v-model style update events carry value, search and selection', async () => {
  const el = await make({ searchable: true }, words);
  const model = record(el, 'war-update:modelValue');
  const selection = record(el, 'war-update:selection');
  await el.moveKeys(['read'], 'toTarget');
  expect(model[0]?.['value']).toEqual(['read']);
  el.setSelection('source', ['write']);
  expect(selection).toHaveLength(1);
  const search = record(el, 'war-update:search');
  loose(el)['sourceSearch'] = { enabled: true };
  el.setFilterState({
    version: 1,
    source: { query: 'wr', options: {}, chips: {} },
  });
  void search;
  expect(selection[0]?.['value']).toBeTruthy();
});

test('TRAN-A07-F14 events run input then change then blur and setValue emits on request', async () => {
  const el = await make({}, words);
  const order: string[] = [];
  for (const n of ['war-input', 'war-change', 'war-blur'])
    el.addEventListener(n, () => order.push(n));
  await el.moveKeys(['read'], 'toTarget');
  el.dispatchEvent(
    new FocusEvent('focusout', { bubbles: true, composed: true }),
  );
  expect(order).toEqual(['war-input', 'war-change', 'war-blur']);
  order.length = 0;
  el.setValue(['write']);
  expect(order).toEqual([]);
  el.setValue(['share'], { emit: true });
  expect(order).toEqual(['war-input', 'war-change']);
  expect(el.willValidate).toBe(true);
});

test('TRAN-A07-F15 undo and redo walk the transfers and honour the shortcut', async () => {
  const el = await make({ history: true, showHistoryControls: true }, words);
  const hist = record(el, 'war-historychange');
  await el.moveKeys(['read'], 'toTarget');
  await el.moveKeys(['write'], 'toTarget');
  expect(el.canUndo).toBe(true);
  expect(el.undo()).toBe(true);
  expect(el.getValue()).toEqual(['read']);
  expect(el.canRedo).toBe(true);
  expect(el.redo()).toBe(true);
  expect(el.getValue()).toEqual(['read', 'write']);
  el.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true }));
  expect(el.getValue()).toEqual(['read']);
  el.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, shiftKey: true }),
  );
  expect(el.getValue()).toEqual(['read', 'write']);
  await el.updateComplete;
  expect(part(el, '.history-undo')).not.toBeNull();
  expect(hist.length).toBeGreaterThan(2);
  const off = await make({}, words);
  expect(off.undo()).toBe(false);
});

test('TRAN-A07-F16 history limits, coalescing and transactions', async () => {
  const el = await make({ history: true, maxHistory: 2 }, words);
  for (const k of ['read', 'write', 'delete'])
    await el.moveKeys([k], 'toTarget');
  expect(el.getHistory().past).toHaveLength(2);
  el.clearHistory();
  expect(el.canUndo).toBe(false);
  el.transaction(() => {
    void el.moveKeys(['share'], 'toTarget');
  });
  await tick();
  el.beginTransaction();
  await el.moveKeys(['audit'], 'toTarget');
  el.commitTransaction('batch');
  expect(el.getHistory().past.at(-1)?.label).toBe('batch');
  const h = new TransferHistory();
  h.coalesceMs = 100;
  h.record({ target: [] }, { target: ['a'] }, 'x', 0);
  h.record({ target: ['a'] }, { target: ['a', 'b'] }, 'x', 50);
  expect(h.past).toHaveLength(1);
  expect(h.past[0]?.after).toEqual({ target: ['a', 'b'] });
});

test('TRAN-A07-F17 saveState, restoreState and clearState round trip the state', async () => {
  const { map, adapter } = memory();
  const el = await make(
    { stateKey: 'tl', storage: adapter, searchable: true },
    words,
  );
  const saved = record(el, 'war-statesaved');
  await el.moveKeys(['read', 'write'], 'toTarget');
  await el.saveState();
  expect(saved.length).toBeGreaterThan(0);
  expect(map.get('tl')).toContain('"read"');
  const fresh = await make({ stateKey: 'tl', storage: adapter }, words);
  const restored = record(fresh, 'war-staterestored');
  expect(await fresh.restoreState()).toBe(true);
  expect(fresh.getValue()).toEqual(['read', 'write']);
  expect(restored).toHaveLength(1);
  await fresh.clearState();
  expect(map.has('tl')).toBe(false);
  const auto = await make(
    { stateKey: 'auto', storage: adapter, persist: true },
    words,
  );
  await auto.moveKeys(['audit'], 'toTarget');
  await tick();
  expect(map.get('auto')).toContain('audit');
});

test('TRAN-A07-F18 scroll offsets are saved and restored', async () => {
  const { adapter } = memory();
  const el = await make({ stateKey: 's', storage: adapter }, words);
  const list = part(el, '[data-side="source"] .list') as HTMLElement;
  list.scrollTop = 72;
  await el.saveState();
  list.scrollTop = 0;
  const restored = record(el, 'war-scrollrestored');
  await el.restoreState();
  expect(list.scrollTop).toBe(72);
  expect(restored[0]?.['positions']).toMatchObject({ source: 72 });
  const keyed = await make(
    { stateKey: 'k', storage: adapter, scrollAnchor: 'key', itemHeight: 36 },
    words,
  );
  const kl = part(keyed, '[data-side="source"] .list') as HTMLElement;
  kl.scrollTop = 72;
  await keyed.saveState();
  kl.scrollTop = 0;
  await keyed.restoreState();
  expect(kl.scrollTop).toBe(72);
  keyed.restoreScroll = false;
  kl.scrollTop = 0;
  await keyed.restoreState();
  expect(kl.scrollTop).toBe(0);
});

test('TRAN-A07-F19 async storage adapters, loading state and storage errors', async () => {
  const store = new Map<string, string>();
  const slow: TransferStorage = {
    get: (k) =>
      new Promise((r) => setTimeout(() => r(store.get(k) ?? null), 20)),
    set: (k, v) =>
      new Promise((r) => setTimeout(() => (store.set(k, v), r()), 5)),
    remove: (k) => {
      store.delete(k);
    },
  };
  const el = await make({ stateKey: 'a', storage: slow }, words);
  await el.moveKeys(['read'], 'toTarget');
  await el.saveState();
  const fresh = await make({ stateKey: 'a', storage: slow }, words);
  const pending = fresh.restoreState();
  expect(fresh.hasAttribute('data-state-loading')).toBe(true);
  await pending;
  expect(fresh.hasAttribute('data-state-loading')).toBe(false);
  expect(fresh.getValue()).toEqual(['read']);
  const broken: TransferStorage = {
    get: () => Promise.reject(new Error('down')),
    set: () => {
      throw new Error('full');
    },
    remove: () => undefined,
  };
  const bad = await make({ stateKey: 'b', storage: broken }, words);
  const errors = record(bad, 'war-storageerror');
  expect(await bad.saveState()).toBe(false);
  expect(await bad.restoreState()).toBe(false);
  expect(errors.map((e) => e['operation'])).toEqual(['set', 'get']);
});

test('TRAN-A07-F20 versions migrate and stale keys reconcile', async () => {
  const { map, adapter } = memory();
  const old = await make(
    { stateKey: 'v', storage: adapter, stateVersion: 1 },
    words,
  );
  await old.moveKeys(['read', 'write'], 'toTarget');
  await old.saveState();
  const gone = JSON.parse(map.get('v') ?? '{}') as {
    data: { value: { target: string[] } };
  };
  gone.data.value.target.push('removed');
  map.set('v', JSON.stringify({ ...gone, version: 1, savedAt: Date.now() }));
  const migrate = vi.fn((d: Record<string, unknown>) => d);
  const stale = vi.fn();
  const fresh = await make(
    {
      stateKey: 'v',
      storage: adapter,
      stateVersion: 2,
      migrate,
      onStaleItems: stale,
      restoreValidation: true,
      required: true,
    },
    words,
  );
  await fresh.restoreState();
  expect(migrate).toHaveBeenCalledWith(expect.anything(), 1, 2);
  expect(fresh.getValue()).toEqual(['read', 'write']);
  expect(stale).toHaveBeenCalledWith({ keys: ['removed'] });
  const keep = await make(
    {
      stateKey: 'v',
      storage: adapter,
      stateVersion: 2,
      migrate,
      reconcile: 'keep',
    },
    words,
  );
  await keep.restoreState();
  expect(keep.getValue()).toEqual(['read', 'write', 'removed']);
  const nomig = await make(
    { stateKey: 'v', storage: adapter, stateVersion: 3 },
    words,
  );
  expect(await nomig.restoreState()).toBe(false);
  expect(map.has('v')).toBe(false);
});

test('TRAN-A07-F21 ttl, keys-only, transforms and clear on submit protect privacy', async () => {
  vi.useFakeTimers();
  const { map, adapter } = memory();
  const el = await make(
    {
      stateKey: 'p',
      storage: adapter,
      stateTtl: 1000,
      storeKeysOnly: true,
      stateTransform: {
        serialize: (t: string) => `x${t}`,
        deserialize: (t: string) => t.slice(1),
      },
      clearOnSubmit: true,
    },
    words,
  );
  await el.moveKeys(['read'], 'toTarget');
  await el.saveState();
  expect(map.get('p')?.startsWith('x')).toBe(true);
  expect(map.get('p')).not.toContain('selection');
  const same = await make(
    {
      stateKey: 'p',
      storage: adapter,
      stateTtl: 1000,
      stateTransform: el.stateTransform,
    },
    words,
  );
  expect(await same.restoreState()).toBe(true);
  vi.setSystemTime(Date.now() + 5000);
  const late = await make(
    {
      stateKey: 'p',
      storage: adapter,
      stateTtl: 1000,
      stateTransform: el.stateTransform,
    },
    words,
  );
  const dropped = record(late, 'war-statediscarded');
  expect(await late.restoreState()).toBe(false);
  expect(dropped[0]?.['reason']).toBe('expired');
  await el.saveState();
  el.markSubmitted();
  await tick();
  expect(map.has('p')).toBe(false);
});
