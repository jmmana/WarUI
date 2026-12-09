import { WarSelect } from './war-select.js';

export const fruit = [
  { value: 'apple', label: 'Apple' },
  { value: 'apricot', label: 'Apricot' },
  { value: 'banana', label: 'Banana', disabled: true },
  { value: 'cherry', label: 'Cherry' },
];

export async function create(
  props: Record<string, unknown> = {},
  parent: HTMLElement = document.body,
): Promise<WarSelect> {
  const el = new WarSelect();
  Object.assign(el, { options: fruit, ...props });
  parent.append(el);
  await el.updateComplete;
  return el;
}

export const $ = <T extends HTMLElement = HTMLElement>(
  el: WarSelect,
  name: string,
): T => el.shadowRoot!.querySelector<T>(`[part~=${name}]`)!;
export const labels = (el: WarSelect) =>
  [...el.shadowRoot!.querySelectorAll('[role=option]')].map((node) =>
    node.textContent.trim(),
  );
export const active = (el: WarSelect) =>
  el.shadowRoot!.querySelector('[data-active]')?.textContent.trim();
export const value = (el: WarSelect) =>
  $(el, 'value')?.textContent.trim() ?? '';
export const message = (el: WarSelect) =>
  $(el, 'message')?.textContent.trim() ?? '';
export const announced = (el: WarSelect) =>
  el.shadowRoot!.querySelector('[role=status]')!.textContent.trim();

export async function settle(el: WarSelect): Promise<void> {
  for (let i = 0; i < 3; i++) {
    await Promise.resolve();
    await el.updateComplete;
  }
}
export async function press(el: WarSelect, ...keys: string[]) {
  for (const key of keys) {
    const search = el.open ? $(el, 'search') : null;
    (search ?? $(el, 'trigger')).dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );
    await settle(el);
  }
}
export async function type(el: WarSelect, text: string) {
  const input = $<HTMLInputElement>(el, 'search');
  input.value = text;
  input.dispatchEvent(new Event('input'));
  await settle(el);
}
export async function choose(el: WarSelect, label: string) {
  el.show();
  await settle(el);
  [...el.shadowRoot!.querySelectorAll<HTMLElement>('[role=option]')]
    .find((node) => node.textContent.trim() === label)!
    .click();
  await settle(el);
}
export function events<T = unknown>(el: WarSelect, name: string): T[] {
  const seen: T[] = [];
  el.addEventListener(name, (event) =>
    seen.push((event as CustomEvent<T>).detail),
  );
  return seen;
}
