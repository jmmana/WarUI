import { afterEach, expect, test } from 'vitest';

// Only the class is imported, so the tags module arrives with the lazy chunk.
import './war-combo-box.js';
import type { WarComboBox } from './war-combo-box.js';

afterEach(() => document.body.replaceChildren());

async function mount(props: Partial<WarComboBox> = {}) {
  const el = document.createElement('war-combo-box') as WarComboBox;
  Object.assign(el, { multiple: true, allowCustom: true, ...props });
  const limits: unknown[] = [];
  el.addEventListener('war-limit', (e) => limits.push((e as CustomEvent).detail));
  document.body.append(el);
  // updateComplete would also wait for a held chunk.
  await expect.poll(() => el.shadowRoot!.querySelector('input')).toBeTruthy();
  const input = el.shadowRoot!.querySelector('input')!;
  const enter = (text: string) => {
    input.value = text;
    input.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
    const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true, cancelable: true });
    input.dispatchEvent(event);
    return event;
  };
  return { el, enter, limits };
}

test('Enter before the tags chunk loads adds the tag once it does', async () => {
  const feature = (customElements.get('war-combo-box') as typeof WarComboBox).features['multiple'];
  const load = feature.load;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  Object.assign(feature, { load: () => gate.then(load) });
  const { el, enter, limits } = await mount();
  expect(enter('Porto').defaultPrevented).toBe(true);
  expect(el.values ?? []).toEqual([]);
  release();
  await expect.poll(() => el.values).toEqual(['Porto']);
  expect(limits).toEqual([]);
  Object.assign(feature, { load });
});

test('Enter adds a tag with the chunk loaded, and no limit is reported by default', async () => {
  const { el, enter, limits } = await mount();
  await el.updateComplete;
  enter('Porto');
  enter('Oslo');
  expect(el.values).toEqual(['Porto', 'Oslo']);
  expect(limits).toEqual([]);
});

test('max-selected still limits the tags added with Enter', async () => {
  const { el, enter, limits } = await mount({ maxSelected: 2 });
  await el.updateComplete;
  for (const text of ['Porto', 'Oslo', 'Faro']) enter(text);
  expect(el.values).toEqual(['Porto', 'Oslo']);
  expect(limits).toEqual([{ kind: 'max', limit: 2 }]);
});
