import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-popover.js';
import '../dropdown/war-dropdown.js';
import type { WarPopover } from './war-popover.js';
import type { WarDropdown } from '../dropdown/war-dropdown.js';

afterEach(() => document.body.replaceChildren());

async function make() {
  const pop = document.createElement('war-popover') as WarPopover;
  pop.transition = 'none';
  const anchor = document.createElement('button');
  anchor.slot = 'trigger';
  anchor.textContent = 'Open';
  pop.append(anchor);
  document.body.append(pop);
  await pop.updateComplete;
  await Promise.resolve();
  return { pop, anchor };
}
const escape = () =>
  document.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }),
  );

// The first case runs before anything has downloaded the panel code.
describe('the open-panel code loaded on first use', () => {
  it('opens on the first click and then closes on Escape', async () => {
    const { pop, anchor } = await make();
    anchor.click();
    await vi.waitFor(() =>
      expect(anchor.getAttribute('aria-expanded')).toBe('true'),
    );
    escape();
    await vi.waitFor(() => expect(pop.open).toBe(false));
  });

  it('resolves show() with the panel already dismissible', async () => {
    const { pop } = await make();
    await pop.show();
    escape();
    await vi.waitFor(() => expect(pop.open).toBe(false));
  });

  it('moves through a dropdown with the keyboard after show()', async () => {
    const drop = document.createElement('war-dropdown') as WarDropdown;
    Object.assign(drop, {
      transition: 'none',
      items: [
        { id: 'a', label: 'Apple' },
        { id: 'b', label: 'Banana' },
      ],
    });
    document.body.append(drop);
    await drop.updateComplete;
    await drop.show();
    await vi.waitFor(() => expect(drop.getState().active).toBe('a'));
    drop
      .shadowRoot!.querySelector('[part="body"] div')!
      .dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      );
    await vi.waitFor(() => expect(drop.getState().active).toBe('b'));
  });
});
