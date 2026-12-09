import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createSpeedDialDriver,
  resolveSafeDirection,
  type WarSpeedDial,
} from './war-speed-dial.js';

async function create(props: Partial<WarSpeedDial> = {}) {
  const el = document.createElement('war-speed-dial') as WarSpeedDial;
  Object.assign(el, {
    label: 'Create',
    actions: [
      { id: 'a', label: 'Alpha' },
      { id: 'b', label: 'Beta', color: 'danger' },
    ],
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  return el;
}

afterEach(() => document.body.replaceChildren());

describe('WarSpeedDial', () => {
  it('opens, reports war-toggle and keeps a history', async () => {
    const el = await create({ trackHistory: true });
    const toggle = vi.fn();
    el.addEventListener('war-toggle', toggle);
    el.openDial();
    await el.updateComplete;
    expect(el.dataset['warOpen']).toBe('true');
    expect(toggle).toHaveBeenCalledOnce();
    expect(el.getActionHistory()[0]?.type).toBe('open');
    el.clearActionHistory();
    expect(el.getActionHistory()).toHaveLength(0);
  });

  it('sends war-select and stays open when it is cancelled', async () => {
    const el = await create();
    el.addEventListener('war-select', (event) => event.preventDefault());
    const driver = createSpeedDialDriver(el);
    await driver.choose('a');
    expect(el.open).toBe(true);
  });

  it('marks the intent colour of an action', async () => {
    const el = await create({ defaultOpen: true });
    await el.updateComplete;
    expect(
      el
        .shadowRoot!.querySelector('[data-id="b"]')!
        .getAttribute('data-intent'),
    ).toBe('danger');
  });

  it('picks the roomiest side when the preferred one is too small', () => {
    const box = (top: number, left: number) => ({
      top,
      left,
      bottom: top + 50,
      right: left + 50,
      width: 50,
      height: 50,
    });
    const bounds = { ...box(0, 0), bottom: 600, right: 800 };
    expect(resolveSafeDirection('up', box(500, 400), bounds)).toBe('up');
    expect(resolveSafeDirection('up', box(0, 0), bounds)).toBe('right');
  });
});
