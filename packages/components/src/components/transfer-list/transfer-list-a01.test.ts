import { afterEach, expect, test, vi } from 'vitest';
import {
  transferListAll,
  transferListCheck,
  transferListLabels as labels,
  transferListMake as make,
  transferListMove as move,
  transferListObjects as objects,
  transferListPart,
  transferListRecord as record,
  transferListWords as words,
} from './transfer-test-kit.js';

afterEach(() => document.body.replaceChildren());
const k = (list: unknown[]): string[] => list.map(String);

test('TRAN-A01-F01 primitive items start in the source pane and move between panes', async () => {
  const warn = vi.spyOn(console, 'warn');
  const el = await make(
    { sourceTitle: 'Disabled', targetTitle: 'Enabled' },
    words,
  );
  expect(labels(el, 'source')).toEqual(words);
  expect(labels(el, 'target')).toEqual([]);
  expect(transferListPart(el, '[data-side="target"] .title')?.textContent).toBe(
    'Enabled',
  );
  await transferListCheck(el, 'source', 'read', 'audit');
  await move(el);
  expect(labels(el, 'target')).toEqual(['read', 'audit']);
  expect(labels(el, 'source')).not.toContain('read');
  await transferListCheck(el, 'target', 'read');
  await move(el, 'moveToSource');
  expect(labels(el, 'source')).toContain('read');
  expect(warn).not.toHaveBeenCalled();
  const empty = await make({}, []);
  expect(transferListAll(empty, '.empty')).toHaveLength(2);
});

test('TRAN-A01-F02 defaultValue seeds the target once and reset restores it', async () => {
  const el = await make({ defaultValue: ['b'] });
  expect(labels(el, 'target')).toEqual(['Beta']);
  el.defaultValue = ['a'];
  await el.updateComplete;
  expect(labels(el, 'target')).toEqual(['Beta']);
  await transferListCheck(el, 'source', 'Alpha');
  await move(el);
  expect(labels(el, 'target')).toEqual(['Beta', 'Alpha']);
  el.reset();
  await el.updateComplete;
  expect(labels(el, 'target')).toEqual(['Alpha']);
});

test('TRAN-A01-F03 a controlled value drives the target and only proposes changes', async () => {
  const el = await make({ value: ['a'] });
  const log = record(el, 'war-change');
  await transferListCheck(el, 'source', 'Beta');
  await move(el);
  expect(log[0]!.value).toEqual(['a', 'b']);
  expect(labels(el, 'target')).toEqual(['Alpha']);
  el.value = ['a', 'b'];
  await el.updateComplete;
  expect(labels(el, 'target')).toEqual(['Alpha', 'Beta']);
});

test('TRAN-A01-F04 selectedKeys is controlled per side and reports the changed pane', async () => {
  const el = await make({ defaultSelectedKeys: { source: ['a'] } });
  expect(el.getSelection('source')).toEqual(['a']);
  const seen: unknown[] = [];
  el.onSelectionChange = (next, detail) => seen.push([next, detail['side']]);
  await transferListCheck(el, 'source', 'Beta');
  expect(seen[0]).toEqual([{ source: ['a', 'b'], target: [] }, 'source']);
  el.selectedKeys = { source: ['d'], target: [] };
  await el.updateComplete;
  await transferListCheck(el, 'source', 'Alpha');
  expect(el.getSelection('source')).toEqual(['d']);
  expect(seen).toHaveLength(2);
});

test('TRAN-A01-F05 object items use key, label and disabled by default', async () => {
  const el = await make({ defaultValue: ['d'] });
  expect(labels(el, 'target')).toEqual(['Delta']);
  const result = el.setSelection('source', ['c', 'a']);
  expect(result.ignored).toEqual([{ key: 'c', reason: 'disabled' }]);
  expect(el.getSelection('source')).toEqual(['a']);
  await el.moveKeys(['c'], 'toTarget');
  expect(labels(el, 'target')).toEqual(['Delta']);
});

test('TRAN-A01-F06 accessors define the key and the label', async () => {
  const items = [
    { id: 1, name: 'One' },
    { id: 2, name: 'Two' },
  ];
  const el = await make(
    {
      getItemKey: (i: { id: number }) => i.id,
      getItemLabel: (i: { name: string }) => i.name.toUpperCase(),
    },
    items,
  );
  expect(labels(el, 'source')).toEqual(['ONE', 'TWO']);
  await el.moveKeys([2], 'toTarget');
  expect(el.getValue()).toEqual([2]);
});

test('TRAN-A01-F07 fieldNames map dot-paths and accessors win', async () => {
  const items = [
    { meta: { code: 'x1' }, text: 'Ex', info: 'Note', off: true },
    { meta: { code: 'x2' }, text: 'Why', info: 'More', off: false },
  ];
  const fieldNames = {
    key: 'meta.code',
    label: 'text',
    description: 'info',
    disabled: 'off',
  };
  const el = await make({ fieldNames }, items);
  expect(labels(el, 'source')).toEqual(['Ex', 'Why']);
  expect(transferListAll(el, '.description')[0]?.textContent?.trim()).toBe(
    'Note',
  );
  el.setSelection('source', ['x1', 'x2']);
  expect(el.getSelection('source')).toEqual(['x2']);
  el.getItemLabel = (i: unknown) => `L-${(i as { text: string }).text}`;
  await el.updateComplete;
  expect(labels(el, 'source')[0]).toBe('L-Ex');
});

test('TRAN-A01-F08 keyEquality decides how keys are compared', async () => {
  const items = [
    { key: 1, label: 'One' },
    { key: 2, label: 'Two' },
  ];
  const strict = await make({ value: ['1'] }, items);
  expect(labels(strict, 'target')).toEqual(['1']);
  const loose = await make({ value: ['1'], keyEquality: 'string' }, items);
  expect(labels(loose, 'target')).toEqual(['One']);
  expect(labels(loose, 'source')).toEqual(['Two']);
});

test('TRAN-A01-F09 one change event per transfer carries the moved delta', async () => {
  const el = await make({ defaultValue: ['a'] });
  const calls: unknown[][] = [];
  el.onValueChange = (v, d) => calls.push([v, d]);
  await el.moveKeys(['b', 'c', 'a'], 'toTarget', 'button');
  expect(calls).toHaveLength(1);
  const d = calls[0]![1] as Record<string, unknown>;
  expect(d['movedKeys']).toEqual(['b']);
  expect(d['direction']).toBe('toTarget');
  expect(d['previousValue']).toEqual(['a']);
  expect(d['movedItems']).toEqual([objects[1]]);
  expect(d['trigger']).toBe('button');
});

test('TRAN-A01-F10 beforeTransfer can cancel or narrow a transfer, sync or async', async () => {
  const el = await make();
  el.onBeforeTransfer = () => false;
  expect((await el.moveKeys(['a'], 'toTarget')).cancelled).toBe(true);
  expect(el.getValue()).toEqual([]);
  el.onBeforeTransfer = (d) => [d.keys[0]];
  await el.moveKeys(['a', 'b'], 'toTarget');
  expect(el.getValue()).toEqual(['a']);
  el.onBeforeTransfer = () => Promise.resolve(true);
  const pending = el.moveKeys(['d'], 'toTarget');
  expect(el.transferPending).toBe(true);
  await pending;
  expect(el.transferPending).toBe(false);
  expect(el.getValue()).toEqual(['a', 'd']);
  el.onBeforeTransfer = () => Promise.reject(new Error('no'));
  expect((await el.moveKeys(['b'], 'toTarget')).cancelled).toBe(true);
});

test('TRAN-A01-F11 targetOrder places moved keys and the value follows the display order', async () => {
  const append = await make({ defaultValue: ['d'] });
  await append.moveKeys(['a'], 'toTarget');
  expect(append.getValue()).toEqual(['d', 'a']);
  const prepend = await make({ defaultValue: ['d'], targetOrder: 'prepend' });
  await prepend.moveKeys(['a'], 'toTarget');
  expect(labels(prepend, 'target')).toEqual(['Alpha', 'Delta']);
  const ordered = await make({ defaultValue: ['d'], targetOrder: 'source' });
  await ordered.moveKeys(['a'], 'toTarget');
  expect(ordered.getValue()).toEqual(['a', 'd']);
});

test('TRAN-A01-F12 valueFormat items reads and emits current item references', async () => {
  const stale = { key: 'b', label: 'Old' };
  const el = await make({ valueFormat: 'items', value: [stale] });
  expect(labels(el, 'target')).toEqual(['Beta']);
  const log = record(el, 'war-change');
  await el.moveKeys(['a'], 'toTarget');
  expect(log[0]!.value[1]).toBe(objects[0]);
  expect(el.getValue()).toContain(objects[1]);
});

test('TRAN-A01-F13 the imperative API reads and writes the model', async () => {
  const el = await make();
  el.setValue(['a']);
  await el.updateComplete;
  expect(el.getValue()).toEqual(['a']);
  await el.moveKeys(['c', 'b'], 'toTarget');
  expect(el.getValue()).toEqual(['a', 'b']);
  await el.moveAll('toTarget');
  expect(k(el.getValue() as unknown[])).toEqual(['a', 'b', 'd']);
  await el.moveAll('toSource');
  expect(el.getValue()).toEqual([]);
  el.setSelection('source', ['a']);
  expect(el.getSelection()).toEqual({ source: ['a'], target: [] });
  el.defaultValue = ['d'];
  el.reset();
  expect(el.getValue()).toEqual(['d']);
});

test('TRAN-A01-F14 a refresh with the same keys keeps selection, focus and emits nothing', async () => {
  const el = await make({ defaultSelectedKeys: { source: ['a'] } });
  const changes = record(el, 'war-change');
  const selections = record(el, 'war-selectionchange');
  transferListAll(el, '[data-side="source"] .item')[1]?.focus();
  el.items = objects.map((o) => ({ ...o }));
  await el.updateComplete;
  expect(changes).toHaveLength(0);
  expect(selections).toHaveLength(0);
  expect(el.getSelection('source')).toEqual(['a']);
  el.items = objects.slice(1);
  await el.updateComplete;
  expect(el.getSelection('source')).toEqual([]);
  expect(selections).toHaveLength(1);
});

test('TRAN-A01-F15 missing keys are retained or pruned once loading ends', async () => {
  const el = await make({ value: ['a', 'zzz'], loading: true });
  const missing = vi.fn();
  el.onMissingKeys = missing;
  expect(missing).not.toHaveBeenCalled();
  expect(labels(el, 'target')).toEqual(['Alpha', 'zzz']);
  el.renderMissingItem = (key: unknown) => `Gone ${String(key)}`;
  el.loading = false;
  await el.updateComplete;
  expect(missing).toHaveBeenCalledWith(['zzz']);
  expect(labels(el, 'target')).toEqual(['Alpha', 'Gone zzz']);
  const pruned = await make({
    defaultValue: ['a', 'zzz'],
    missingKeyPolicy: 'prune',
  });
  expect(labels(pruned, 'target')).toEqual(['Alpha']);
});

test('TRAN-A01-F16 duplicate keys keep the first and are reported once, grouped', async () => {
  const seen: unknown[] = [];
  const items = [
    { key: 'a', label: 'First' },
    { key: 'a', label: 'Second' },
    { key: 'b', label: 'B' },
  ];
  const el = document.createElement('war-transfer-list');
  el.onDataError = (d) => seen.push(d);
  el.items = items;
  document.body.append(el);
  await el.updateComplete;
  expect(labels(el, 'source')).toEqual(['First', 'B']);
  expect(seen).toHaveLength(1);
  expect(
    (seen[0] as { issues: { type: string; keys: unknown[] }[] }).issues,
  ).toEqual([{ type: 'duplicate-key', keys: ['a'] }]);
  el.requestUpdate();
  await el.updateComplete;
  expect(seen).toHaveLength(1);
});

test('TRAN-A01-F17 targets give one pane and one key list per bucket', async () => {
  const targets = [
    { id: 'one', title: 'Team A' },
    { id: 'two', title: 'Team B' },
  ];
  const el = await make({ targets, defaultValue: { one: ['a'], two: [] } });
  expect(transferListAll(el, '.pane')).toHaveLength(3);
  await el.moveKeys(['b'], { from: 'source', to: 'two' });
  expect(el.getValue()).toEqual({ one: ['a'], two: ['b'] });
  const single = await make({ defaultValue: ['a'] });
  expect(single.getValue()).toEqual(['a']);
});

test('TRAN-A01-F18 change details always carry from and to', async () => {
  const targets = [{ id: 'one' }, { id: 'two' }];
  const el = await make({ targets });
  const log = record(el, 'war-change');
  await el.moveKeys(['a'], { from: 'source', to: 'one' });
  await el.moveKeys(['a'], { from: 'one', to: 'two' });
  expect([log[0]!.from, log[0]!.to, log[1]!.from, log[1]!.to]).toEqual([
    'source',
    'one',
    'one',
    'two',
  ]);
  const single = await make();
  const l2 = record(single, 'war-change');
  await single.moveKeys(['a'], 'toTarget');
  await single.moveKeys(['a'], 'toSource');
  expect([l2[0]!.from, l2[0]!.to, l2[1]!.from, l2[1]!.to]).toEqual([
    'source',
    'target',
    'target',
    'source',
  ]);
});

test('TRAN-A01-F19 shared membership lets a key live in several buckets', async () => {
  const targets = [{ id: 'one' }, { id: 'two' }];
  const el = await make({ targets, membership: 'shared' });
  await el.moveKeys(['a'], { from: 'source', to: 'one' });
  await el.moveKeys(['a'], { from: 'source', to: 'two' });
  expect(el.getValue()).toEqual({ one: ['a'], two: ['a'] });
  expect(labels(el, 'source')).toContain('Alpha');
  const dup = await el.moveKeys(['a'], { from: 'source', to: 'one' });
  expect(dup.skippedKeys).toEqual([{ key: 'a', reason: 'duplicate' }]);
  const exclusive = await make({ targets });
  await exclusive.moveKeys(['a'], { from: 'source', to: 'one' });
  expect(labels(exclusive, 'source')).not.toContain('Alpha');
});

test('TRAN-A01-F20 form value carries one entry per target key and validity follows required', async () => {
  const proto = HTMLElement.prototype as unknown as {
    attachInternals?: () => unknown;
  };
  const forms: { value?: FormData; flags?: Record<string, boolean> }[] = [];
  proto.attachInternals = () => {
    const state: { value?: FormData; flags?: Record<string, boolean> } = {};
    forms.push(state);
    return {
      setFormValue: (v: FormData) => (state.value = v),
      setValidity: (f: Record<string, boolean>) => (state.flags = f),
    };
  };
  try {
    const el = await make({ name: 'picked', required: true });
    expect(forms[0]?.flags?.['valueMissing']).toBe(true);
    await el.moveKeys(['a', 'b'], 'toTarget');
    await el.updateComplete;
    expect(forms[0]?.value?.getAll('picked')).toEqual(['a', 'b']);
    expect(forms[0]?.flags).toEqual({});
    el.formResetCallback();
    await el.updateComplete;
    expect(el.getValue()).toEqual([]);
    await make({
      name: 'p',
      targets: [{ id: 'x' }],
      defaultValue: { x: ['a'] },
    });
    expect(forms[1]?.value?.getAll('p[x]')).toEqual(['a']);
  } finally {
    delete proto.attachInternals;
  }
});
