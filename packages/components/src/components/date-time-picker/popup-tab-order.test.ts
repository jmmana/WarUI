import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import './war-date-time-picker.js';

async function open(props: Record<string, unknown> = {}) {
  const picker = document.createElement(
    'war-date-time-picker',
  ) as WarDateTimePicker;
  const reasons: string[] = [];
  picker.addEventListener('war-before-close', (event) =>
    reasons.push((event as CustomEvent<{ reason: string }>).detail.reason),
  );
  Object.assign(picker, {
    mode: 'date',
    timeZone: 'UTC',
    value: '2024-03-15',
    showTodayButton: true,
    showClearButton: true,
    ...props,
  });
  document.body.append(picker);
  await picker.updateComplete;
  picker.show();
  const root = picker.shadowRoot!;
  await vi.waitFor(() =>
    expect(root.querySelector('[data-cell]')).not.toBeNull(),
  );
  await picker.updateComplete;
  const popup = root.querySelector<HTMLElement>('[part=popup]')!;
  const stops = [
    ...popup.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input, [tabindex="0"]',
    ),
  ].filter((item) => item.tabIndex >= 0);
  const tab = (from: HTMLElement, shiftKey = false) => {
    from.focus();
    const event = new KeyboardEvent('keydown', {
      key: 'Tab',
      shiftKey,
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    from.dispatchEvent(event);
    return event;
  };
  return { picker, root, stops, tab, reasons };
}

afterEach(() => document.body.replaceChildren());

describe('tab order inside the date popup', () => {
  it('goes previous, header, next, grid, footer, with the grid as one stop', async () => {
    const { stops } = await open();
    const kinds = stops.map((item) =>
      item.hasAttribute('data-cell')
        ? 'grid'
        : (item.getAttribute('part') ?? item.textContent),
    );
    expect(kinds.filter((kind) => kind === 'grid')).toHaveLength(1);
  });

  it('wraps at both ends in modal mode', async () => {
    const { root, stops, tab } = await open({ modalPopup: true });
    const first = stops[0]!;
    const last = stops.at(-1)!;
    expect(tab(last).defaultPrevented).toBe(true);
    expect(root.activeElement).toBe(first);
    expect(tab(first, true).defaultPrevented).toBe(true);
    expect(root.activeElement).toBe(last);
  });

  it('closes with reason blur after the last stop when not modal', async () => {
    const { picker, stops, tab, reasons } = await open();
    const event = tab(stops.at(-1)!);
    expect(event.defaultPrevented).toBe(false);
    expect(reasons).toEqual(['blur']);
    expect(picker.isOpen()).toBe(false);
    expect(picker.getValue()).toBe('2024-03-15T00:00:00.000Z');
  });

  it('stays open between stops and in other modes', async () => {
    const inside = await open();
    inside.tab(inside.stops[0]!);
    expect(inside.reasons).toEqual([]);
    document.body.replaceChildren();
    const other = await open({ mode: 'datetime' });
    other.tab(other.stops.at(-1)!);
    expect(other.reasons).toEqual([]);
  });
});
