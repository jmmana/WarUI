import '../war-dropdown.js';
import type { WarDropdown } from '../war-dropdown.js';

export const tick = () => new Promise((done) => setTimeout(done, 5));

export const dropdownFruit = [
  { id: 'a', label: 'Apple' },
  { id: 'b', label: 'Banana' },
  { id: 'c', label: 'Cherry', disabled: true },
];

/** Mounts a dropdown with sample items and returns it with small query helpers. */
export async function mountDropdown(props: Partial<WarDropdown> = {}) {
  const drop = document.createElement('war-dropdown') as WarDropdown;
  Object.assign(drop, { transition: 'none', items: dropdownFruit }, props);
  document.body.append(drop);
  await drop.updateComplete;
  await tick();
  const item = (id: string) =>
    drop.shadowRoot!.querySelector<HTMLElement>(`[data-id="${id}"]`)!;
  const open = async () => {
    await drop.show();
    await tick();
  };
  return { drop, item, open };
}
