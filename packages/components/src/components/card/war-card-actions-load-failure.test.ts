import { afterEach, expect, test, vi } from 'vitest';
import { WarCard } from './war-card.js';
import type { CardAction } from './card-actions-types.js';

const actions = WarCard.features.actions;
const real = actions.load;

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

const button = (el: WarCard, id: string) =>
  el.shadowRoot!.querySelector<HTMLButtonElement>(`[data-action="${id}"]`);

async function make(primary: CardAction) {
  const el = new WarCard();
  const fired: string[] = [];
  el.addEventListener('war-action', (event) =>
    fired.push((event as CustomEvent<{ id: string }>).detail.id),
  );
  el.primaryAction = primary;
  document.body.append(el);
  await el.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 10));
  await el.updateComplete;
  return { el, fired };
}

// The failed loads run first: a module that loaded once stays loaded.
test('the primary action stays as a working button when its code cannot load', async () => {
  vi.spyOn(actions, 'load').mockImplementation(() => Promise.reject(new Error('offline')));
  const { el, fired } = await make({ id: 'buy', label: 'Buy' });
  button(el, 'buy')!.click();
  await vi.waitFor(() => expect(fired).toEqual(['buy']));
});

test('an action that must confirm does not run without its code', async () => {
  vi.spyOn(actions, 'load').mockImplementation(() => Promise.reject(new Error('offline')));
  const { el, fired } = await make({ id: 'drop', label: 'Drop', confirm: true });
  expect(button(el, 'drop')!.disabled).toBe(true);
  expect(fired).toEqual([]);
});

test('the region is kept while loading and an early shortcut is queued', async () => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  vi.spyOn(actions, 'load').mockImplementation(() => gate.then(real));
  const el = new WarCard();
  const fired: string[] = [];
  el.addEventListener('war-action', (event) =>
    fired.push((event as CustomEvent<{ id: string }>).detail.id),
  );
  el.primaryAction = { id: 'save', label: 'Save', shortcut: 'Mod+S' };
  document.body.append(el);
  await new Promise((resolve) => setTimeout(resolve, 10));
  expect(el.shadowRoot!.querySelector('[part~="actions"] [data-pending]')).not.toBeNull();
  const key = new KeyboardEvent('keydown', { key: 's', ctrlKey: true, bubbles: true, composed: true, cancelable: true });
  el.dispatchEvent(key);
  expect(key.defaultPrevented).toBe(true);
  expect(fired).toEqual([]);
  release();
  await vi.waitFor(() => expect(fired).toEqual(['save']));
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[data-pending]')).toBeNull();
});
