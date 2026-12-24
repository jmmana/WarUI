import { getDriverActiveOption, getDriverInput, getDriverOptions, applyDriverPress, getDriverRoot, applyDriverSelectOption, applyDriverSettle, applyDriverTap, applyDriverType, applyDriverWaitFor } from './autocomplete-testing-driver.js';
export interface AutoCompleteDriverTarget extends HTMLElement {
  show(): void;
  hide(): void;
  clear(): void;
  readonly selectedValue: unknown;
  readonly inputValue: string;
  readonly updateComplete: Promise<boolean>;
}

/** High-level actions and state-based waits over one element. */
export function getAutoCompleteDriver(el: AutoCompleteDriverTarget) {
  const input = (): HTMLInputElement => getDriverInput(el);
  const root = (): ShadowRoot => getDriverRoot(el);
  const options = (): HTMLElement[] => getDriverOptions(el);
  const waitFor = (check: () => boolean, label: string) =>
    applyDriverWaitFor(el, check, label);
  const press = (key: string, init: KeyboardEventInit = {}) =>
    applyDriverPress(el, key, init);
  return {
    type: (text: string) => applyDriverType(el, text),
    async open() {
      el.show();
      await applyDriverSettle(el);
    },
    selectOption: (label: string) => applyDriverSelectOption(el, label),
    async clear() {
      el.clear();
      await applyDriverSettle(el);
    },
    getValue: () => el.selectedValue,
    getInputText: () => el.inputValue,
    getOptions: () => options().map((o) => o.textContent.trim()),
    isOpen: () => input().getAttribute('aria-expanded') === 'true',
    getActiveOption: () => getDriverActiveOption(el),
    waitForOptions: (n = 1) => waitFor(() => options().length >= n, 'options'),
    waitForOpen: () =>
      waitFor(() => input().getAttribute('aria-expanded') === 'true', 'open'),
    waitForIdle: () =>
      waitFor(() => input().getAttribute('aria-busy') !== 'true', 'idle'),
    waitForError: () =>
      waitFor(() => root().querySelector('[part~=error]') !== null, 'error'),
    pressKey: press,
    arrowDown: () => press('ArrowDown'),
    arrowUp: () => press('ArrowUp'),
    home: () => press('Home'),
    end: () => press('End'),
    escape: () => press('Escape'),
    enter: () => press('Enter'),
    tab: () => press('Tab'),
    tap: (label: string) => applyDriverTap(el, label),
  };
}

/** Hover and tap-outside helpers for pointer tests. */
export function autoCompleteDriverPointer(el: AutoCompleteDriverTarget) {
  const options = (): HTMLElement[] => [
    ...el.shadowRoot!.querySelectorAll<HTMLElement>('[role=option]'),
  ];
  return {
    hoverOption(label: string): void {
      const hit = options().find((o) => o.textContent.trim() === label);
      if (!hit) throw new Error(`no option ${label}`);
      hit.dispatchEvent(
        new PointerEvent('pointermove', {
          bubbles: true,
          pointerType: 'mouse',
        }),
      );
      hit.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    },
    tapOutside(): void {
      el.ownerDocument.body.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          pointerType: 'touch',
        }),
      );
    },
  };
}

export * from './autocomplete-testing-sources.js';
export * from './autocomplete-testing-recorders.js';

// Names published in 2.0.0.
export { createAutoCompleteMockSource as autoCompleteCreateMockSource, createAutoCompleteRandom as autoCompleteSeededRandom, getAutoCompleteGenerateOptions as autoCompleteGenerateOptions, createAutoCompleteAsyncMockSource as autoCompleteCreateAsyncMockSource } from './autocomplete-testing-sources.js';
export { getAutoCompleteRecordSource as autoCompleteRecordSource, getAutoCompleteRecordEvents as autoCompleteRecordEvents, computeAutoCompleteCaptureAnnouncements as autoCompleteCaptureAnnouncements, getAutoCompleteAssertContract as autoCompleteAssertContract, getAutoCompleteRunSourceContract as autoCompleteRunSourceContract } from './autocomplete-testing-recorders.js';
export { getAutoCompleteDriver as autoCompleteDriver };
