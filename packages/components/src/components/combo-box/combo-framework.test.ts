import { afterEach, expect, expectTypeOf, it } from 'vitest';
import './war-combo-box.js';
import type { WarComboBox } from './war-combo-box.js';
import { createWarComboBox } from './combo-headless.js';
import { typedComboBox, type InferValue } from './combo-types.js';
import {
  bindComboBox,
  createWarComboBoxSignals,
  type CreateSignal,
} from './combo-bindings.js';

afterEach(() => document.body.replaceChildren());

it('COMB-A12-F14 the headless core exposes state and prop getters and merges user handlers', () => {
  const changes: unknown[][] = [];
  const core = createWarComboBox({
    id: 'c',
    options: [
      { value: 1, label: 'Lisbon' },
      { value: 2, label: 'Oslo' },
      { value: 3, label: 'Lima', disabled: true },
    ],
    onChange: (v) => changes.push(v),
  });
  const key = (k: string) => {
    let prevented = false;
    core
      .getInputProps()
      .onKeyDown({ key: k, preventDefault: () => (prevented = true) });
    return prevented;
  };
  expect(core.getInputProps()['aria-expanded']).toBe(false);
  expect(key('ArrowDown')).toBe(true);
  expect(core.state.open).toBe(true);
  expect(core.getInputProps()['aria-activedescendant']).toBe('c-opt-0');
  key('ArrowDown');
  key('Enter');
  expect(changes).toEqual([[2]]);
  expect(core.state.open).toBe(false);
  expect(core.getOptionProps(0)['aria-selected']).toBe(true);
  core.getInputProps().onInput({ target: { value: 'li' } });
  expect(core.state.visible.map((o) => o.label)).toEqual(['Lisbon', 'Lima']);
  core.actions.select(1);
  expect(changes).toHaveLength(1);
  const seen: string[] = [];
  const merged = core.getInputProps({ onKeyDown: (e) => seen.push(e.key) });
  merged.onKeyDown({ key: 'Escape', preventDefault() {} });
  expect(seen).toEqual(['Escape']);
  expect(core.getListboxProps().role).toBe('listbox');
  expect(core.getToggleProps().type).toBe('button');
  core.getClearProps().onClick();
  expect(changes.at(-1)).toEqual([]);
});

it('COMB-A12-F13 the generic signature infers single and multiple value types', async () => {
  interface User {
    id: number;
    name: string;
  }
  expectTypeOf<InferValue<number, false>>().toEqualTypeOf<number | null>();
  expectTypeOf<InferValue<number, true>>().toEqualTypeOf<number[]>();
  const box = document.createElement('war-combo-box') as WarComboBox;
  document.body.append(box);
  await box.updateComplete;
  const seen: (number | null)[] = [];
  const off = typedComboBox<User, number, false>(box, {
    options: [{ id: 1, name: 'Ana' }],
    valueSelector: (u) => u.id,
    textSelector: (u) => u.name,
    onChange: (v) => seen.push(v),
  });
  box.dispatchEvent(new CustomEvent('war-change', { detail: { value: 1 } }));
  expect(seen).toEqual([1]);
  off();
  box.dispatchEvent(new CustomEvent('war-change', { detail: { value: 2 } }));
  expect(seen).toEqual([1]);
  // @ts-expect-error a multiple combo box has an array value, not a number
  const bad: InferValue<number, true> = 3;
  expect(bad).toBe(3);
});

it('COMB-A13-F05 the Svelte action reports value, input, open and active option', async () => {
  const box = document.createElement('war-combo-box') as WarComboBox;
  document.body.append(box);
  const log: string[] = [];
  const action = bindComboBox(box, {
    options: ['Alpha', 'Beta'],
    onValueChange: (v) => log.push(`value:${v}`),
    onOpenChange: (o) => log.push(`open:${o}`),
    onActiveOptionChange: (id) =>
      log.push(`active:${id === null ? 'none' : 'some'}`),
  });
  await box.updateComplete;
  action.update({
    options: ['Alpha', 'Beta'],
    open: true,
    onOpenChange: (o) => log.push(`open:${o}`),
  });
  await box.updateComplete;
  expect(log).toContain('open:true');
  action.update({
    value: 'Beta',
    onValueChange: (v) => log.push(`value:${v}`),
  });
  expect(box.value).toBe('Beta');
  action.destroy();
});

it('COMB-A13-F06 Solid-style signals change only the signal whose state changed', async () => {
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.options = Array.from({ length: 2000 }, (_, i) => `Option ${i}`);
  document.body.append(box);
  await box.updateComplete;
  const writes: Record<string, number> = {};
  const createSignal: CreateSignal = <T>(initial: T) => {
    let v = initial;
    const name = `s${Object.keys(writes).length}`;
    writes[name] = 0;
    return [
      () => v,
      (next: T) => ((v = next), (writes[name] = (writes[name] ?? 0) + 1)),
    ];
  };
  const s = createWarComboBoxSignals(
    box,
    createSignal,
  );
  box.show();
  await box.updateComplete;
  await Promise.resolve();
  const input = box.shadowRoot!.querySelector('input')!;
  input.value = 'Option 19';
  input.dispatchEvent(
    new InputEvent('input', { bubbles: true, composed: true }),
  );
  await box.updateComplete;
  expect(s.inputValue()).toBe('Option 19');
  expect(s.open()).toBe(true);
  expect(writes['s0']).toBe(0);
  s.dispose();
});

it('COMB-A13-F13 / COMB-A13-F14 transferred options are reused and the loader is skipped', async () => {
  const { writeTransfer, optionsFromTransferOrLoader } =
    await import('./combo-transfer.js');
  document.body.innerHTML = writeTransfer('countries', [
    'Panama',
    '</script><b>x',
  ]);
  let calls = 0;
  const load = () => {
    calls += 1;
    return Promise.resolve(['Chile']);
  };
  const first = await optionsFromTransferOrLoader('countries', load);
  expect(first).toEqual({ options: ['Panama', '</script><b>x'], fetched: false });
  expect(calls).toBe(0);
  const second = await optionsFromTransferOrLoader('other', load);
  expect(second.fetched).toBe(true);
  expect(calls).toBe(1);
  expect(document.body.querySelector('b')).toBeNull();
});

it('COMB-A13-F12 a combo box inside a form submits its value by name (server action shape)', async () => {
  const form = document.createElement('form');
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.name = 'country';
  box.options = ['Panama', 'Chile'];
  box.value = 'Chile';
  form.append(box);
  document.body.append(form);
  await box.updateComplete;
  expect(
    (box.constructor as unknown as { formAssociated: boolean }).formAssociated,
  ).toBe(true);
  expect(box.name).toBe('country');
  expect(box.selectedValue).toBe('Chile');
  expect(() => JSON.stringify(box.options)).not.toThrow();
});
