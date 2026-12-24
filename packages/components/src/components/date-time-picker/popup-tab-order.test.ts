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
  const names = (stops: HTMLElement[]) =>
    stops.map((item) =>
      item.hasAttribute('data-cell') ? 'grid' : item.getAttribute('part'),
    );
  const header = ['previous', 'title', 'next', 'grid'];

  it('goes previous, header, next, grid, footer', async () => {
    const { stops } = await open();
    expect(names(stops)).toEqual([...header, 'today-button', 'clear-button']);
  });

  it('ends at the grid when the footer is hidden', async () => {
    const { stops } = await open({
      showTodayButton: false,
      showClearButton: false,
    });
    expect(names(stops)).toEqual(header);
  });

  it('skips the previous button at the minimum month', async () => {
    const { stops } = await open({ min: '2024-03-01' });
    expect(names(stops)).toEqual([
      'title',
      'next',
      'grid',
      'today-button',
      'clear-button',
    ]);
  });

  it('marks the header buttons at the limits and leaves them inert', async () => {
    const { picker, root } = await open({ min: '2024-02-10', max: '2024-03-31' });
    const button = (part: string) =>
      root.querySelector<HTMLButtonElement>(`[part="${part}"]`)!;
    const off = (part: string) => button(part).getAttribute('aria-disabled');
    expect(off('next')).toBe('true');
    expect(off('previous')).toBeNull();
    button('previous').focus();
    button('previous').click();
    await picker.updateComplete;
    expect(off('previous')).toBe('true');
    expect(off('next')).toBeNull();
    expect(root.activeElement).toBe(button('previous'));
    const title = button('title').textContent;
    button('previous').click();
    await picker.updateComplete;
    expect(button('title').textContent).toBe(title);
  });

  it('wraps back from a header button that reached its limit', async () => {
    const { root, stops, tab } = await open({
      modalPopup: true,
      min: '2024-03-01',
    });
    const previous = root.querySelector<HTMLElement>('[part=previous]')!;
    expect(tab(previous, true).defaultPrevented).toBe(true);
    expect(root.activeElement).toBe(stops.at(-1));
  });

  it('marks a modal popup and names the header buttons', async () => {
    const { root } = await open({ modalPopup: true });
    expect(root.querySelector('[part=popup]')!.getAttribute('aria-modal')).toBe(
      'true',
    );
    const label = (part: string) =>
      root.querySelector(`[part="${part}"]`)!.getAttribute('aria-label') ??
      root.querySelector(`[part="${part}"]`)!.textContent.trim();
    expect(label('previous')).toBe('Previous month');
    expect(label('next')).toBe('Next month');
    expect(label('title')).toContain('2024');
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
    await vi.waitFor(() => expect(picker.isOpen()).toBe(false));
    expect(new Set(reasons)).toEqual(new Set(['blur']));
    expect(picker.isOpen()).toBe(false);
    expect(picker.getValue()).toBe('2024-03-15T00:00:00.000Z');
  });

  it('stays open between stops and in other modes', async () => {
    const inside = await open();
    inside.tab(inside.stops[0]!);
    await new Promise((resolve) => setTimeout(resolve));
    expect(inside.reasons).toEqual([]);
    document.body.replaceChildren();
    const other = await open({ mode: 'datetime' });
    other.tab(other.stops.at(-1)!);
    await new Promise((resolve) => setTimeout(resolve));
    expect(other.reasons).toEqual([]);
  });
});
