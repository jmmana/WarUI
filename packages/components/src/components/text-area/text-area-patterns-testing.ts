import { countText, countWords, countLines } from './text-area-helpers.js';
import type { WarTextAreaDebugState } from './text-area-patterns-types.js';

// ---------------------------------------------------------------------------
// F12 — Testing & Debugging Helpers
// ---------------------------------------------------------------------------

export interface WarTextAreaSimulateOptions {
  append?: boolean;
  caret?: number;
}

export interface WarTextAreaTestableElement extends HTMLElement {
  value: string;
  updateComplete: Promise<boolean>;
  getState?: () => WarTextAreaDebugState;
}

/** Simulates user typing into a `<war-text-area>` element in tests. */
export async function applySimulatedTextAreaType(
  el: WarTextAreaTestableElement,
  text: string,
  options: WarTextAreaSimulateOptions = {},
): Promise<WarTextAreaDebugState> {
  await el.updateComplete;
  const ta = el.shadowRoot?.querySelector('textarea');
  if (!ta) {
    throw new Error('simulateTextAreaType: inner textarea not found');
  }
  ta.focus();
  ta.dispatchEvent(new FocusEvent('focus', { bubbles: true, composed: true }));

  const nextValue = options.append ? `${ta.value}${text}` : text;
  const caret = options.caret ?? nextValue.length;
  ta.value = nextValue;
  ta.setSelectionRange(caret, caret);
  ta.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await el.updateComplete;

  return getTextAreaDebugState(el);
}

/** Simulates a paste action into a `<war-text-area>` element in tests. */
export async function applySimulatedTextAreaPaste(
  el: WarTextAreaTestableElement,
  pastedText: string,
): Promise<WarTextAreaDebugState> {
  await el.updateComplete;
  const ta = el.shadowRoot?.querySelector('textarea');
  if (!ta) {
    throw new Error('simulateTextAreaPaste: inner textarea not found');
  }
  ta.focus();
  const start = ta.selectionStart ?? ta.value.length;
  const end = ta.selectionEnd ?? start;

  const pasteEvent = new Event('paste', {
    bubbles: true,
    composed: true,
    cancelable: true,
  }) as Event & {
    clipboardData?: { getData: (type: string) => string };
  };
  Object.defineProperty(pasteEvent, 'clipboardData', {
    value: {
      getData: (type: string) => (type === 'text/plain' ? pastedText : ''),
    },
  });
  ta.dispatchEvent(pasteEvent);

  if (!pasteEvent.defaultPrevented) {
    const nextValue =
      ta.value.slice(0, start) + pastedText + ta.value.slice(end);
    const caret = start + pastedText.length;
    ta.value = nextValue;
    ta.setSelectionRange(caret, caret);
    ta.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  }

  await el.updateComplete;
  return getTextAreaDebugState(el);
}

/** Reads the structured debug/test state snapshot from a `<war-text-area>`. */
export function getTextAreaDebugState(
  el: WarTextAreaTestableElement,
): WarTextAreaDebugState {
  if (typeof el.getState === 'function') {
    return el.getState();
  }
  const ta = el.shadowRoot?.querySelector('textarea');
  const value = el.value ?? ta?.value ?? '';
  const selectionStart = ta?.selectionStart ?? 0;
  const selectionEnd = ta?.selectionEnd ?? 0;
  return {
    value,
    defaultValue: '',
    selectionStart,
    selectionEnd,
    selectedText: value.slice(selectionStart, selectionEnd),
    charCount: countText(value, 'grapheme', 'en'),
    wordCount: countWords(value, 'en'),
    lineCount: countLines(value),
    focused: Boolean(el.shadowRoot?.activeElement === ta),
    disabled: Boolean(ta?.disabled),
    readOnly: Boolean(ta?.readOnly),
    valid: true,
    validating: false,
    dirty: false,
    pristine: true,
    touched: false,
    errors: [],
    warnings: [],
    pattern: '',
  };
}

/** Asserts that `<war-text-area>` state matches all expected fields. */
export function handleTextAreaStateAssertion(
  el: WarTextAreaTestableElement,
  expected: Partial<WarTextAreaDebugState>,
): WarTextAreaDebugState {
  const actual = getTextAreaDebugState(el);
  for (const [key, expVal] of Object.entries(expected)) {
    const actualVal = actual[key as keyof WarTextAreaDebugState];
    const equal =
      Array.isArray(expVal) || (typeof expVal === 'object' && expVal !== null)
        ? JSON.stringify(actualVal) === JSON.stringify(expVal)
        : actualVal === expVal;
    if (!equal) {
      throw new Error(
        `assertTextAreaState mismatch for "${key}": expected ${JSON.stringify(expVal)}, got ${JSON.stringify(actualVal)}`,
      );
    }
  }
  return actual;
}

export { applySimulatedTextAreaType as simulateTextAreaType };

export { applySimulatedTextAreaPaste as simulateTextAreaPaste };

export { handleTextAreaStateAssertion as assertTextAreaState };
