import { type WarSpinnerMode } from './spinner-reliability-clock.js';
import { normalizeSpinnerMode } from './spinner-reliability-diagnostics.js';

/** Ergonomic Shadow-DOM-piercing test driver for `<war-spinner>`. */
export interface WarSpinnerDriver {
  readonly element: HTMLElement;
  isSpinning(): boolean;
  isDeterminate(): boolean;
  getMode(): WarSpinnerMode;
  getRole(): string | null;
  getValue(): number | null;
  getValueText(): string;
  getLabel(): string;
  hasSlowHint(): boolean;
  getSlowHint(): string;
  getAnnouncement(): string;
  getCancelButton(): HTMLButtonElement | null;
  cancel(): boolean;
  describe(): string;
  assertSpinning(expected?: boolean): void;
  assertValue(expected: number): void;
  assertValueText(expected: string | RegExp): void;
  assertLabel(expected: string | RegExp): void;
  assertSlowHint(expected?: boolean): void;
}

/** Finds the spinner element from an element, a selector or the document. */
function findSpinnerElement(target?: string | Element | null, root?: ParentNode): HTMLElement {
  if (target instanceof HTMLElement) return target;
  const container =
    root ?? (typeof document !== 'undefined' ? document : undefined);
  if (!container) {
    throw new Error(
      'createSpinnerDriver(): no document or root container available.',
    );
  }
  const selector = typeof target === 'string' ? target : 'war-spinner';
  const found = container.querySelector(selector);
  if (!(found instanceof HTMLElement)) {
    throw new Error(
      `createSpinnerDriver(): no element matched selector "${selector}".`,
    );
  }
  return found;
}

/** Creates the readers of the value, label, hint and announcement texts. */
function createSpinnerTextReaders(element: HTMLElement) {
  const getValueText = (): string => {
    const aria = element.getAttribute('aria-valuetext');
    if (aria !== null && aria.trim() !== '') return aria.trim();
    const valueNode = element.shadowRoot?.querySelector('[part="value"]');
    return valueNode?.textContent?.trim() ?? '';
  };

  const getLabel = (): string => {
    const aria = element.getAttribute('aria-label');
    if (aria !== null && aria.trim() !== '') return aria.trim();
    const labelNode = element.shadowRoot?.querySelector('[part="label"]');
    return labelNode?.textContent?.trim() ?? '';
  };

  const getSlowHint = (): string => {
    const hintNode = element.shadowRoot?.querySelector('[part="hint"]');
    return hintNode?.textContent?.trim() ?? '';
  };

  const hasSlowHint = (): boolean => getSlowHint() !== '';

  const getAnnouncement = (): string => {
    const announcer = element.shadowRoot?.querySelector('[part="announcer"]');
    return announcer?.textContent?.trim() ?? '';
  };
  return { getValueText, getLabel, hasSlowHint, getSlowHint, getAnnouncement };
}

/** Creates the readers that inspect the spinner state through Shadow DOM. */
function createSpinnerReaders(element: HTMLElement) {
  const textReaders = createSpinnerTextReaders(element);
  const { getLabel } = textReaders;
  const isSpinning = (): boolean => {
    const attr = element.getAttribute('data-war-spinning');
    if (attr !== null) return attr === 'true';
    return element.getAttribute('spinning') !== 'false';
  };

  const isDeterminate = (): boolean => {
    const attr = element.getAttribute('data-war-determinate');
    if (attr !== null) return attr === 'true';
    return element.getAttribute('role') === 'progressbar';
  };

  const getMode = (): WarSpinnerMode =>
    normalizeSpinnerMode(element.getAttribute('data-war-mode'));

  const getRole = (): string | null => element.getAttribute('role');

  const getValue = (): number | null => {
    const raw = element.getAttribute('aria-valuenow');
    if (raw === null) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  };

  const getCancelButton = (): HTMLButtonElement | null => {
    const button = element.shadowRoot?.querySelector<HTMLButtonElement>(
      'button[part~="cancel"]',
    );
    return button ?? null;
  };

  const cancel = (): boolean => {
    const button = getCancelButton();
    if (!button || button.getAttribute('aria-disabled') === 'true')
      return false;
    button.click();
    return true;
  };

  const describe = (): string =>
    `WarSpinner(spinning=${String(isSpinning())}, value=${String(getValue())}, mode="${getMode()}", label="${getLabel()}")`;
  return { isSpinning, isDeterminate, getMode, getRole, getValue, ...textReaders, getCancelButton, cancel, describe };
}

/** True when the text matches the expected pattern or contains the expected text. */
function matchesSpinnerText(actual: string, expected: string | RegExp): boolean {
  return expected instanceof RegExp ? expected.test(actual) : actual.includes(expected);
}

/** Creates the assertions that compare the spinner state to the expected one. */
function createSpinnerAsserts(readers: ReturnType<typeof createSpinnerReaders>) {
  const { isSpinning, getValue, getValueText, getLabel, hasSlowHint, describe } = readers;
  const assertSpinning = (expected = true): void => {
    const actual = isSpinning();
    if (actual !== expected) {
      throw new Error(
        `Expected spinning=${String(expected)}, received ${String(actual)}. State: ${describe()}`,
      );
    }
  };

  const assertValue = (expected: number): void => {
    const actual = getValue();
    if (actual !== expected) {
      throw new Error(
        `Expected value=${String(expected)}, received ${String(actual)}. State: ${describe()}`,
      );
    }
  };

  const assertValueText = (expected: string | RegExp): void => {
    const actual = getValueText();
    const ok = matchesSpinnerText(actual, expected);
    if (!ok) {
      throw new Error(
        `Expected valueText to match ${String(expected)}, received "${actual}". State: ${describe()}`,
      );
    }
  };

  const assertLabel = (expected: string | RegExp): void => {
    const actual = getLabel();
    const ok = matchesSpinnerText(actual, expected);
    if (!ok) {
      throw new Error(
        `Expected label to match ${String(expected)}, received "${actual}". State: ${describe()}`,
      );
    }
  };

  const assertSlowHint = (expected = true): void => {
    const actual = hasSlowHint();
    if (actual !== expected) {
      throw new Error(
        `Expected slowHint=${String(expected)}, received ${String(actual)}. State: ${describe()}`,
      );
    }
  };
  return { assertSpinning, assertValue, assertValueText, assertLabel, assertSlowHint };
}

/**
 * Creates a framework-agnostic test driver (`createSpinnerDriver`) that pierces
 * Shadow DOM cleanly to inspect spinner state and trigger cancellation.
 */
export function createSpinnerDriver(
  target?: string | Element | null,
  root?: ParentNode,
): WarSpinnerDriver {
  const element = findSpinnerElement(target, root);
  const readers = createSpinnerReaders(element);
  return { element, ...readers, ...createSpinnerAsserts(readers) };
}
