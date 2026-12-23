import type { WarBottomSheet } from './war-bottom-sheet.js';

/**
 * Test driver that reaches through the shadow root. It only uses DOM events, so
 * it runs under any test runner that executes in the page.
 */
/** Dispatches a synthetic pointer event on a bottom sheet shadow-DOM target. */
function dispatchDriverPointer(target: HTMLElement, type: string, y: number): boolean {
  return     target.dispatchEvent(
      new PointerEvent(type, {
        pointerId: 1,
        pointerType: 'mouse',
        button: 0,
        clientX: 0,
        clientY: y,
        bubbles: true,
        composed: true,
      }),
    );
}

export function createBottomSheetDriver(sheet: WarBottomSheet) {
  const part = (name: string) =>
    sheet.shadowRoot?.querySelector<HTMLElement>(`[part="${name}"]`) ?? null;
  const describe = () =>
    `state=${sheet.dataset.warState} detent=${sheet.dataset.warDetent} dismissible=${sheet.dismissible}`;
  const need = (name: string): HTMLElement => {
    const found = part(name);
    if (!found) throw new Error(`No ${name} (${describe()})`);
    return found;
  };
  return {
    describe,
    part,
    open: () => sheet.openSheet(),
    close: () => sheet.closeSheet(),
    clickBackdrop: () => need('backdrop').click(),
    clickClose: () => need('close-button').click(),
    pressHandle: (key: 'ArrowUp' | 'ArrowDown' | 'Home' | 'End') =>
      need('handle').dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true }),
      ),
    /** Drags the handle by `distance` pixels; positive moves down. */
    swipe(distance: number) {
      const handle = need('handle');
      dispatchDriverPointer(handle, 'pointerdown', 0);
      dispatchDriverPointer(handle, 'pointermove', distance / 2);
      dispatchDriverPointer(handle, 'pointermove', distance);
      dispatchDriverPointer(handle, 'pointerup', distance);
    },
    expectState(state: string, detent?: string) {
      if (
        sheet.dataset.warState !== state ||
        (detent !== undefined && sheet.dataset.warDetent !== detent)
      )
        throw new Error(
          `Expected state=${state}${detent ? ` detent=${detent}` : ''}, got ${describe()}`,
        );
    },
  };
}
