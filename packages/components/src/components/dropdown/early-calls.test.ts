/** Menu-bar keys work right after creation, before the bar module loads. */
import { afterEach, expect, it, vi } from 'vitest';
import { WarDropdown } from './war-dropdown.js';

afterEach(() => document.body.replaceChildren());

it('moves across the bar from the keyboard right after the first update', async () => {
  const make = () => {
    const el = new WarDropdown();
    el.menuBar = 'bar';
    el.items = [{ id: 'x', label: 'X' }];
    document.body.append(el);
    return el;
  };
  const first = make();
  const second = make();
  await first.updateComplete;
  await second.updateComplete;
  const trigger = (el: WarDropdown) => el.shadowRoot!.querySelector<HTMLElement>('[part~="trigger"]')!;
  const event = new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true, cancelable: true });
  trigger(first).dispatchEvent(event);
  expect(event.defaultPrevented).toBe(true);
  await vi.waitFor(() => expect(second.shadowRoot!.activeElement).toBe(trigger(second)));
});
