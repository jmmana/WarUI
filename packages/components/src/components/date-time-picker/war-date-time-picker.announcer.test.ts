import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarDateTimePickerAnnouncement } from './announcement.js';
import './full.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

afterEach(() => document.body.replaceChildren());

async function mount(props: Partial<WarDateTimePicker> = {}) {
  const el = Object.assign(
    document.createElement('war-date-time-picker') as WarDateTimePicker,
    {
      display: 'inline',
      mode: 'date',
      announce: true,
      ...props,
    },
  );
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const region = (el: WarDateTimePicker) =>
  el.shadowRoot!.querySelector('[part=live]');
const text = (el: WarDateTimePicker) => region(el)?.textContent.trim();

describe('DATE-A16-F25 announcer', () => {
  it('hands the interceptor a typed message and uses its answer', async () => {
    const seen: WarDateTimePickerAnnouncement[] = [];
    const el = await mount({
      onAnnounce: (a) => {
        seen.push(a);
        return `app: ${a.message}`;
      },
    });
    await el.sendAnnouncement('5 nights');
    expect(seen).toEqual([
      expect.objectContaining({
        type: 'custom',
        message: '5 nights',
        politeness: 'polite',
      }),
    ]);
    expect(seen[0]!.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(text(el)).toBe('app: 5 nights');
  });

  it('drops a message on null, keeps it on no answer', async () => {
    const el = await mount({ onAnnounce: () => null });
    await el.sendAnnouncement('quiet');
    expect(text(el)).toBe('');
    el.onAnnounce = () => undefined;
    await el.sendAnnouncement('loud');
    expect(text(el)).toBe('loud');
  });

  it('keeps the default message when the interceptor throws', async () => {
    const error = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    const el = await mount({
      onAnnounce: () => {
        throw new Error('boom');
      },
    });
    await el.sendAnnouncement('still said');
    expect(text(el)).toBe('still said');
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });

  it('routes to an external announcer and draws no region of its own', async () => {
    const announce = vi.fn();
    const el = await mount({ announcer: { announce } });
    await el.sendAnnouncement('elsewhere');
    expect(announce).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'custom', message: 'elsewhere' }),
    );
    expect(region(el)).toBeNull();
  });

  it('suppresses everything on request', async () => {
    const el = await mount({ suppressAnnouncements: true });
    await el.sendAnnouncement('nothing');
    expect(text(el)).toBe('');
  });

  it('types the messages of the picker itself, the same one twice', async () => {
    const onAnnounce = vi.fn();
    const el = await mount({
      selection: 'range',
      defaultValue: '2026-03-15',
      onAnnounce,
    });
    for (const day of el.shadowRoot!.querySelectorAll<HTMLElement>(
      '[data-day="2026-03-02"], [data-day="2026-03-06"]',
    ))
      day.click();
    await el.updateComplete;
    expect(onAnnounce).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'range' }),
    );
  });
});
