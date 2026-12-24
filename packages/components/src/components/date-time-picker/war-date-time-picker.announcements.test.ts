import { afterEach, describe, expect, it, vi } from 'vitest';
import { create } from './__fixtures__/proof.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const getLive = (el: WarDateTimePicker) =>
  (el.shadowRoot ?? el).querySelector('[part~=live]')?.textContent?.trim();

async function pick(el: WarDateTimePicker, index: number): Promise<void> {
  const root = el.shadowRoot ?? el;
  root
    .querySelectorAll<HTMLElement>('[data-cell]:not([disabled])')
    [index]!.click();
  await el.updateComplete;
}

describe('the announcement of a picked value', () => {
  it.each(['date', 'week', 'month', 'quarter', 'year'])(
    'says the pick in %s mode, and only a change',
    async (mode) => {
      const el = await create({ mode, announce: true, display: 'inline' });
      const heard = vi.fn();
      el.addEventListener('war-announce', heard);
      // A day of the month shown, so that picking it does not move the grid.
      const at = mode === 'date' || mode === 'week' ? 10 : 2;
      await pick(el, at);
      expect(getLive(el)).toMatch(/\d/);
      expect(heard).toHaveBeenCalledTimes(1);
      // Picking it again keeps the value, or empties it and says so.
      await pick(el, at);
      const isKept = el.getValue() !== null;
      expect(heard).toHaveBeenCalledTimes(isKept ? 1 : 2);
      if (!isKept) expect(getLive(el)).toBe('Value cleared');
    },
  );

  it('takes the commit message of announcementMessages', async () => {
    const el = await create({
      announce: true,
      display: 'inline',
      announcementMessages: { commit: 'Picked {text}' },
    });
    await pick(el, 2);
    expect(getLive(el)).toMatch(/^Picked /);
  });

  it('says nothing without announce', async () => {
    const el = await create({ display: 'inline' });
    const heard = vi.fn();
    el.addEventListener('war-announce', heard);
    await pick(el, 2);
    expect(heard).not.toHaveBeenCalled();
  });
});
