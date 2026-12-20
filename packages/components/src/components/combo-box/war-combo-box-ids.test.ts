import { afterEach, expect, it } from 'vitest';
import './war-combo-box.js';
import type { WarComboBox } from './war-combo-box.js';
import { applyResetAutocompleteIds } from '../autocomplete/war-autocomplete.js';

afterEach(() => document.body.replaceChildren());

async function make(setup: (b: WarComboBox) => void): Promise<WarComboBox> {
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.options = ['Alpha', 'Beta'];
  setup(box);
  document.body.append(box);
  await box.updateComplete;
  box.show();
  await box.updateComplete;
  return box;
}

const ids = (b: WarComboBox) => ({
  list: b.shadowRoot!.querySelector('[part=listbox]')!.id,
  input: b.shadowRoot!.querySelector('input')!.getAttribute('aria-controls'),
  options: [...b.shadowRoot!.querySelectorAll('[role=option]')].map(
    (o) => o.id,
  ),
});

it('COMB-A13-F09 ids are unique, prefixed, explicit or derived from the option key', async () => {
  applyResetAutocompleteIds();
  const a = await make((b) => (b.idPrefix = 'shop'));
  const b = await make((x) => (x.idPrefix = 'shop'));
  const c = await make((x) => x.setAttribute('id', 'country'));
  const d = await make(
    (x) => (x.getOptionId = (item) => `fruit ${String(item)}`),
  );
  expect(ids(a).list).toBe('shop-1-list');
  expect(ids(b).list).toBe('shop-2-list');
  expect(ids(c).list).toBe('country-list');
  expect(ids(d).options[0]).toMatch(/-opt-fruit_Alpha$/);
  expect(ids(a).input).toBe(ids(a).list);
  const all = [a, b, c, d].flatMap((x) => [ids(x).list, ...ids(x).options]);
  expect(new Set(all).size).toBe(all.length);
});

it('COMB-A13-F09 resetting the counter makes a second render produce the same ids', async () => {
  applyResetAutocompleteIds();
  const first = ids(await make(() => undefined)).list;
  document.body.replaceChildren();
  applyResetAutocompleteIds();
  const second = ids(await make(() => undefined)).list;
  expect(second).toBe(first);
});

it('COMB-A13-F10 defaultOpen opens on first render', async () => {
  const box = await make((b) => (b.defaultOpen = true));
  expect(
    box.shadowRoot!.querySelector('input')!.getAttribute('aria-expanded'),
  ).toBe('true');
});

it('COMB-A13-F11 text typed before hydration survives and war-hydrated reports it', async () => {
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.options = ['Portugal', 'Norway'];
  const root = box.attachShadow({ mode: 'open' });
  const early = document.createElement('input');
  early.setAttribute('part', 'input');
  early.value = 'Por';
  root.append(early);
  const seen: unknown[] = [];
  box.addEventListener('war-hydrated', (e) =>
    seen.push((e as CustomEvent).detail),
  );
  document.body.append(box);
  await box.updateComplete;
  await box.updateComplete;
  expect(box.inputValue).toBe('Por');
  expect(seen).toEqual([{ preserved: 'Por' }]);
  const off = document.createElement('war-combo-box') as WarComboBox;
  off.preserveEarlyInput = false;
  const r2 = off.attachShadow({ mode: 'open' });
  const i2 = document.createElement('input');
  i2.setAttribute('part', 'input');
  i2.value = 'xx';
  r2.append(i2);
  document.body.append(off);
  await off.updateComplete;
  expect(off.inputValue).toBe('');
});
