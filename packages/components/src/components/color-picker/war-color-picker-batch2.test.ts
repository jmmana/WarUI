import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import type { WarColorPicker } from './war-color-picker.js';

const initial = { h: 210, s: 60, v: 80, a: 1 };
async function mount(props: Partial<WarColorPicker> = {}) {
  const element = document.createElement(
    'war-color-picker',
  ) as unknown as WarColorPicker;
  Object.assign(element, { defaultValue: initial }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
function surface(element: WarColorPicker, panel = 'area') {
  return element.shadowRoot!.querySelector<HTMLElement>(
    `[data-panel="${panel}"] [role="slider"]`,
  )!;
}
function key(element: HTMLElement, key = 'ArrowRight', shiftKey = false) {
  element.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      shiftKey,
      bubbles: true,
      composed: true,
    }),
  );
}
function button(element: WarColorPicker, action: string) {
  return element.shadowRoot!.querySelector<HTMLButtonElement>(
    `[data-action="${action}"]`,
  )!;
}
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarColorPicker area A01 layout modes', () => {
  it('COLO-A01-F13 confirms or discards drafts in a modal', async () => {
    const other = document.createElement('div');
    document.body.append(other);
    const e = await mount({ displayMode: 'modal', commitMode: 'confirm' });
    const draft = vi.fn(),
      change = vi.fn();
    e.addEventListener('draftChange', draft);
    e.addEventListener('valueChange', change);
    e.show();
    await e.updateComplete;
    const dialog = e.shadowRoot!.querySelector('[role="dialog"]')!;
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(other.hasAttribute('inert')).toBe(true);
    const before = e.currentValue;
    key(surface(e, 'hue'));
    await e.updateComplete;
    expect(draft).toHaveBeenCalledTimes(1);
    expect(change).not.toHaveBeenCalled();
    button(e, 'cancel').click();
    await e.updateComplete;
    expect(e.currentValue).toBe(before);
    expect(change).not.toHaveBeenCalled();
    expect(other.hasAttribute('inert')).toBe(false);
    e.show();
    await e.updateComplete;
    button(e, 'apply').click();
    await e.updateComplete;
    expect(change).not.toHaveBeenCalled();
    e.show();
    await e.updateComplete;
    key(surface(e, 'hue'));
    button(e, 'apply').click();
    await e.updateComplete;
    expect(change).toHaveBeenCalledTimes(1);
    expect(e.isOpen).toBe(false);
  });
  it('COLO-A01-F13 live mode commits immediately and Escape discards a draft', async () => {
    const e = await mount({ displayMode: 'modal' });
    const change = vi.fn();
    e.addEventListener('valueChange', change);
    e.show();
    await e.updateComplete;
    key(surface(e, 'hue'));
    expect(change).toHaveBeenCalledTimes(1);
    expect(button(e, 'apply')).toBeNull();
    e.hide();
    e.commitMode = 'confirm';
    e.show();
    await e.updateComplete;
    const kept = e.currentValue;
    key(surface(e, 'hue'));
    surface(e, 'hue').dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        composed: true,
      }),
    );
    await e.updateComplete;
    expect(change).toHaveBeenCalledTimes(1);
    expect(e.currentValue).toBe(kept);
  });
  it('COLO-A01-F14 renders a bottom sheet that only the grab handle dismisses', async () => {
    const e = await mount({
      displayMode: 'bottom-sheet',
      sheetHeight: 'half',
    });
    e.show();
    await e.updateComplete;
    const sheet = e.shadowRoot!.querySelector<HTMLElement>('.bottom-sheet')!;
    expect(sheet.dataset.sheetHeight).toBe('half');
    const grab = e.shadowRoot!.querySelector<HTMLElement>('[data-grab]')!;
    const swipe = (target: EventTarget, from: number, to: number) => {
      target.dispatchEvent(
        new PointerEvent('pointerdown', {
          pointerId: 2,
          clientY: from,
          bubbles: true,
        }),
      );
      target.dispatchEvent(
        new PointerEvent('pointerup', {
          pointerId: 2,
          clientY: to,
          bubbles: true,
        }),
      );
    };
    swipe(surface(e), 10, 200);
    expect(e.isOpen).toBe(true);
    swipe(grab, 10, 20);
    expect(e.isOpen).toBe(true);
    swipe(grab, 10, 200);
    await e.updateComplete;
    expect(e.isOpen).toBe(false);
    e.dismissOnSwipe = false;
    e.show();
    await e.updateComplete;
    swipe(e.shadowRoot!.querySelector('[data-grab]')!, 10, 200);
    expect(e.isOpen).toBe(true);
    button(e, 'close').click();
    await e.updateComplete;
    expect(e.isOpen).toBe(false);
  });
});
