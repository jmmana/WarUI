import { afterEach, expect, test, vi } from 'vitest';
import { WarSwitch } from './war-switch.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

async function make(
  props: Partial<WarSwitch> = {},
  label = 'Wi-Fi',
): Promise<WarSwitch> {
  const el = new WarSwitch();
  el.textContent = label;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const button = (el: WarSwitch) => el.shadowRoot!.querySelector('button')!;

test('computes the name, forwards aria-label and builds a text alternative', async () => {
  const el = await make({ description: 'Radio', textAlternative: true });
  expect(el.accessibleName).toBe('Wi-Fi');
  el.setAttribute('aria-label', 'Wireless');
  await el.updateComplete;
  expect(button(el).getAttribute('aria-label')).toBe('Wireless');
  expect(el.describe()).toBe('Wireless: Off. Radio');
  expect(
    el.shadowRoot!.querySelector('[part="text-alternative"]')!.textContent,
  ).toBe(el.describe());
});

test('publishes the key map, reports keys and group positions', async () => {
  const first = await make({ group: 'g', keymap: 'space,arrows' });
  const second = await make({ group: 'g' }, 'Bluetooth');
  expect(first.keyMap().map((k) => k.key)).toContain('ArrowRight');
  const keys: string[] = [];
  first.addEventListener('war-key', (e) =>
    keys.push((e as CustomEvent<{ key: string }>).detail.key),
  );
  button(first).dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
  expect(keys).toEqual(['Space']);
  expect(second.itemInfo()).toMatchObject({ position: 2, size: 2 });
  expect(first.keyboardAlternatives[0]!.keyboard).toBe('Space');
});

test('groups announcement bursts, honors off and summarises changes', async () => {
  const el = await make();
  vi.useFakeTimers();
  el.announce('a');
  el.announce('b');
  const messages: string[] = [];
  el.addEventListener('war-announce', (e) =>
    messages.push((e as CustomEvent<{ message: string }>).detail.message),
  );
  vi.advanceTimersByTime(150);
  expect(messages).toEqual(['b (2)']);
  el.announceLevel = 'off';
  el.announce('c');
  vi.advanceTimersByTime(150);
  expect(messages).toHaveLength(1);
  expect(el.describeChanges()).toBe('No change');
  el.checked = true;
  expect(el.changeSummary).toBe('off → on');
  expect(el.describeChanges()).toContain('changed from off to on');
});

test('showOnFocus shows a tooltip that Escape dismisses', async () => {
  const el = await make({ tooltip: 'Help', showOnFocus: true });
  button(el).dispatchEvent(new FocusEvent('focus'));
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[role="tooltip"]')).not.toBeNull();
  button(el).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[role="tooltip"]')).toBeNull();
});
