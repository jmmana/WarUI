import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-date-picker.js';
import type { WarDatePicker } from './war-date-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
});

async function open() {
  const el = document.createElement('war-date-picker');
  Object.assign(el, {
    mode: 'time',
    hourCycle: 'h23',
    timePresentation: 'wheel',
    value: '07:00',
  });
  document.body.append(el);
  await el.updateComplete;
  el.open = true;
  await vi.waitFor(() => expect(getColumn(el)?.dataset.wheel).toBe(''), {
    timeout: 10_000,
  });
  return el;
}

const getColumn = (el: WarDatePicker) =>
  el.shadowRoot!.querySelector<HTMLElement>('.column')!;

async function handlePresentation(
  el: WarDatePicker,
  presentation: 'list' | 'wheel',
) {
  el.timePresentation = presentation;
  await el.updateComplete;
  await vi.waitFor(() =>
    expect(getColumn(el).hasAttribute('data-wheel')).toBe(
      presentation === 'wheel',
    ),
  );
}

const handleNotch = (column: HTMLElement) => {
  const event = new WheelEvent('wheel', { deltaY: 100, cancelable: true });
  column.dispatchEvent(event);
  return event.defaultPrevented;
};

const handlePointer = (
  target: EventTarget,
  type: string,
  clientY: number,
): void => {
  target.dispatchEvent(
    Object.assign(new Event(type), {
      pointerType: 'mouse',
      button: 0,
      clientY,
    }),
  );
};

describe('war-date-picker wheel, undone', () => {
  it('goes to a list and back', async () => {
    const el = await open();
    await handlePresentation(el, 'list');
    const column = getColumn(el);
    expect(column.style.getPropertyValue('--war-time-wheel-items')).toBe('');
    expect(handleNotch(column)).toBe(false);
    expect(el.value).toBe('07:00');
    await handlePresentation(el, 'wheel');
    expect(handleNotch(getColumn(el))).toBe(true);
    await el.updateComplete;
    // One listener, not two: one notch is one hour.
    expect(el.value).toBe('08:00');
  });

  it('lets a cancelled drag go', async () => {
    const el = await open();
    const column = getColumn(el);
    handlePointer(column, 'pointerdown', 100);
    handlePointer(window, 'pointermove', 60);
    expect(column.hasAttribute('data-dragged')).toBe(true);
    handlePointer(window, 'pointercancel', 60);
    const top = column.scrollTop;
    handlePointer(window, 'pointermove', 10);
    expect(column.scrollTop).toBe(top);
    await vi.waitFor(() =>
      expect(column.hasAttribute('data-dragged')).toBe(false),
    );
  });

  it('drops the window listeners when it leaves in a drag', async () => {
    const el = await open();
    const remove = vi.spyOn(window, 'removeEventListener');
    handlePointer(getColumn(el), 'pointerdown', 100);
    handlePointer(window, 'pointermove', 60);
    el.remove();
    expect(remove.mock.calls.map(([type]) => type)).toEqual(
      expect.arrayContaining(['pointermove', 'pointerup', 'pointercancel']),
    );
    remove.mockRestore();
  });
});
