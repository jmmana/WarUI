import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-popover.js';
import '../dropdown/war-dropdown.js';
import type { WarPopover } from './war-popover.js';
import type { WarDropdown } from '../dropdown/war-dropdown.js';

// Both lazy modules answer late, like a slow download. Nothing here preloads
// them: no pointer or focus event reaches a trigger before the click or key.
const DELAY = vi.hoisted(() => 120);
const slow = vi.hoisted(() => async (load: () => Promise<unknown>) => {
  await new Promise((done) => setTimeout(done, 120));
  return (await load()) as Record<string, unknown>;
});
vi.mock('./popover-surface.js', (load) => slow(load));
vi.mock('../dropdown/dropdown-keys.js', (load) => slow(load));

afterEach(() => document.body.replaceChildren());

async function makePopover() {
  const pop = document.createElement('war-popover') as WarPopover;
  Object.assign(pop, { transition: 'none', autoFocus: true });
  const anchor = document.createElement('button');
  anchor.slot = 'trigger';
  anchor.textContent = 'Open';
  const inside = document.createElement('button');
  inside.textContent = 'Inside';
  pop.append(anchor, inside);
  document.body.append(pop);
  await pop.updateComplete;
  await Promise.resolve();
  return { pop, anchor, inside };
}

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

describe('the first interaction, before any lazy code has arrived', () => {
  // Order matters: the first case is the one with nothing downloaded at all.
  it('opens a dropdown on a click and focuses its first item', async () => {
    const { drop, trigger, focused } = await makeDropdown();
    const started = performance.now();
    trigger().click();
    await vi.waitFor(() => expect(focused()).toBe('a'), wait);
    expect(drop.open).toBe(true);
    // The wait is the download itself: this is what the user pays once.
    expect(performance.now() - started).toBeGreaterThanOrEqual(DELAY - 10);
  });

  it('opens a popover on a click, moves focus in and closes on Escape', async () => {
    const { pop, anchor, inside } = await makePopover();
    anchor.click();
    await vi.waitFor(() => expect(document.activeElement).toBe(inside), wait);
    expect(anchor.getAttribute('aria-expanded')).toBe('true');
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }),
    );
    await vi.waitFor(() => expect(pop.open).toBe(false), wait);
  });
});
