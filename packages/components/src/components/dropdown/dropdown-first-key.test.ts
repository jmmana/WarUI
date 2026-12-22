import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-dropdown.js';
import type { WarDropdown } from './war-dropdown.js';

// Both lazy modules answer late, like a slow download. Nothing here preloads
// them: no pointer or focus event reaches a trigger before the click or key.
const slow = vi.hoisted(() => async (load: () => Promise<unknown>) => {
  await new Promise((done) => setTimeout(done, 120));
  return (await load()) as Record<string, unknown>;
});
vi.mock('../popover/popover-surface.js', (load) => slow(load));
vi.mock('./dropdown-keys.js', (load) => slow(load));

afterEach(() => document.body.replaceChildren());

async function makeDropdown() {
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
  await Promise.resolve();
  const trigger = () =>
    drop.shadowRoot!.querySelector<HTMLElement>('[part~="trigger"]')!;
  const focused = () =>
    (drop.shadowRoot!.activeElement as HTMLElement | null)?.dataset['id'];
  return { drop, trigger, focused };
}

const wait = { timeout: 2000 };

describe('the first key press, before any lazy code has arrived', () => {
  it('opens on ArrowDown, focuses the first item and then moves down', async () => {
    const { drop, trigger, focused } = await makeDropdown();
    trigger().dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    await vi.waitFor(() => expect(focused()).toBe('a'), wait);
    expect(drop.open).toBe(true);
    drop
      .shadowRoot!.querySelector('[part="body"] div')!
      .dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      );
    await vi.waitFor(() => expect(focused()).toBe('b'), wait);
  });
});
