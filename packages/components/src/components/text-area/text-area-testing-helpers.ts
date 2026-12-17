import type { WarTextAreaBinding } from './text-area-framework-helpers.js';
import { applyTextAreaBinding } from './text-area-framework-helpers.js';
import {
  handleTextAreaStateAssertion,
  getTextAreaDebugState,
  applySimulatedTextAreaPaste,
  applySimulatedTextAreaType,
  type WarTextAreaDebugState,
  type WarTextAreaSimulateOptions,
} from './text-area-patterns-helpers.js';
import type { WarTextArea } from './war-text-area.js';

export type WarTextAreaInteraction =
  | { type: 'focus' }
  | { type: 'blur' }
  | { type: 'type'; text: string; options?: WarTextAreaSimulateOptions }
  | { type: 'paste'; text: string }
  | { type: 'clear' }
  | { type: 'reset' }
  | { type: 'select-option'; label: string }
  | {
      type: 'key';
      key: string;
      ctrlKey?: boolean;
      metaKey?: boolean;
      shiftKey?: boolean;
      altKey?: boolean;
    };

function isTextAreaCandidate(el: Element): el is WarTextArea {
  return (
    el.localName === 'war-text-area' || el.localName.endsWith('-text-area')
  );
}

/**
 * Finds a `WarTextArea` (including micro-frontend prefixed `<*-text-area>` tags)
 * by its accessible label without depending on internal shadow DOM selectors.
 */
export function findTextAreaByLabel(
  root: Document | ShadowRoot | HTMLElement,
  labelText: string,
): WarTextArea {
  const normalizedTarget = labelText.trim().toLowerCase();
  const candidates = Array.from(root.querySelectorAll('*')).filter(
    isTextAreaCandidate,
  );
  for (const el of candidates) {
    const slotLabel =
      el.querySelector('[slot="label"]')?.textContent?.trim().toLowerCase() ?? '';
    const propLabel = (el.label ?? '').trim().toLowerCase();
    const attrLabel = (el.getAttribute('label') ?? '').trim().toLowerCase();
    const ariaLabel = (
      el.ariaLabel ??
      el.getAttribute('aria-label') ??
      ''
    )
      .trim()
      .toLowerCase();
    if (
      slotLabel === normalizedTarget ||
      propLabel === normalizedTarget ||
      attrLabel === normalizedTarget ||
      ariaLabel === normalizedTarget
    ) {
      return el;
    }
  }
  throw new Error(
    `findTextAreaByLabel: no text-area found with label "${labelText}"`,
  );
}

/**
 * Applies a string value or `WarTextAreaBinding` model via public properties
 * and awaits `updateComplete`.
 */
export async function setTextAreaData(
  element: WarTextArea,
  data: string | WarTextAreaBinding,
): Promise<WarTextAreaDebugState> {
  if (typeof data === 'string') {
    element.value = data;
  } else {
    applyTextAreaBinding(element, data);
  }
  await element.updateComplete;
  return getTextAreaDebugState(element);
}

/** Reads the public structured state snapshot of a `WarTextArea`. */
export function readTextArea(element: WarTextArea): WarTextAreaDebugState {
  return getTextAreaDebugState(element);
}

/**
 * Triggers user interactions on a `WarTextArea` through public/accessible surfaces
 * (no internal shadow selectors required in caller tests).
 */
export async function handleTextAreaInteraction(
  element: WarTextArea,
  action: WarTextAreaInteraction,
): Promise<WarTextAreaDebugState> {
  await element.updateComplete;
  const testable = element;

  switch (action.type) {
    case 'focus': {
      applyFocusInteraction(element);
      break;
    }
    case 'blur': {
      applyBlurInteraction(element);
      break;
    }
    case 'type':
      return applySimulatedTextAreaType(testable, action.text, action.options);
    case 'paste':
      return applySimulatedTextAreaPaste(testable, action.text);
    case 'clear': {
      const clearBtn = element.shadowRoot?.querySelector<HTMLButtonElement>(
        'button[part="clear-button"]',
      );
      if (clearBtn) clearBtn.click();
      else element.clear();
      break;
    }
    case 'reset':
      element.reset();
      break;
    case 'select-option': {
      applyOptionInteraction(action, element);
      break;
    }
    case 'key': {
      applyKeyInteraction(element, action);
      break;
    }
  }

  await element.updateComplete;
  return getTextAreaDebugState(testable);
}

export interface WarTextAreaTestUtils {
  readonly findByLabel: typeof findTextAreaByLabel;
  readonly setData: typeof setTextAreaData;
  readonly interact: typeof handleTextAreaInteraction;
  readonly read: typeof readTextArea;
  readonly assertState: typeof handleTextAreaStateAssertion;
  readonly plain: {
    findByLabel: typeof findTextAreaByLabel;
    setData: typeof setTextAreaData;
    interact: typeof handleTextAreaInteraction;
    read: typeof readTextArea;
  };
  readonly react: {
    findByLabel: typeof findTextAreaByLabel;
    setData: typeof setTextAreaData;
    interact: typeof handleTextAreaInteraction;
    read: typeof readTextArea;
    triggerChange: (
      element: WarTextArea,
      nextValue: string,
    ) => Promise<WarTextAreaDebugState>;
  };
  readonly angular: {
    findByLabel: typeof findTextAreaByLabel;
    setData: typeof setTextAreaData;
    interact: typeof handleTextAreaInteraction;
    read: typeof readTextArea;
    writeFormControl: (
      element: WarTextArea,
      value: string | null,
    ) => Promise<WarTextAreaDebugState>;
    markTouched: (element: WarTextArea) => Promise<WarTextAreaDebugState>;
  };
  readonly vue: {
    findByLabel: typeof findTextAreaByLabel;
    setData: typeof setTextAreaData;
    interact: typeof handleTextAreaInteraction;
    read: typeof readTextArea;
    updateModelValue: (
      element: WarTextArea,
      nextValue: string,
    ) => Promise<WarTextAreaDebugState>;
  };
  readonly blazor: {
    findByLabel: typeof findTextAreaByLabel;
    setData: typeof setTextAreaData;
    interact: typeof handleTextAreaInteraction;
    read: typeof readTextArea;
    receiveBindValue: (
      element: WarTextArea,
      nextValue: string,
    ) => Promise<WarTextAreaDebugState>;
  };
}

/** Unified, markup-independent testing utilities for plain JS and every framework wrapper. */
export const warTextAreaTestUtils: WarTextAreaTestUtils = Object.freeze<WarTextAreaTestUtils>({
  findByLabel: findTextAreaByLabel,
  setData: setTextAreaData,
  interact: handleTextAreaInteraction,
  read: readTextArea,
  assertState: handleTextAreaStateAssertion,
  plain: {
    findByLabel: findTextAreaByLabel,
    setData: setTextAreaData,
    interact: handleTextAreaInteraction,
    read: readTextArea,
  },
  react: {
    findByLabel: findTextAreaByLabel,
    setData: setTextAreaData,
    interact: handleTextAreaInteraction,
    read: readTextArea,
    async triggerChange(element: WarTextArea, nextValue: string) {
      return applySimulatedTextAreaType(element, nextValue);
    },
  },
  angular: {
    findByLabel: findTextAreaByLabel,
    setData: setTextAreaData,
    interact: handleTextAreaInteraction,
    read: readTextArea,
    async writeFormControl(element: WarTextArea, value: string | null) {
      element.value = value ?? '';
      await element.updateComplete;
      return readTextArea(element);
    },
    async markTouched(element: WarTextArea) {
      element.touched = true;
      await element.updateComplete;
      return readTextArea(element);
    },
  },
  vue: {
    findByLabel: findTextAreaByLabel,
    setData: setTextAreaData,
    interact: handleTextAreaInteraction,
    read: readTextArea,
    async updateModelValue(element: WarTextArea, nextValue: string) {
      return applySimulatedTextAreaType(element, nextValue);
    },
  },
  blazor: {
    findByLabel: findTextAreaByLabel,
    setData: setTextAreaData,
    interact: handleTextAreaInteraction,
    read: readTextArea,
    async receiveBindValue(element: WarTextArea, nextValue: string) {
      return applySimulatedTextAreaType(element, nextValue);
    },
  },
});

/** Convenience aliases for direct subpath imports from `text-area-testing-helpers.js`. */
export const warTestUtils = warTextAreaTestUtils;
export const setData = setTextAreaData;
export const interact = handleTextAreaInteraction;

export { handleTextAreaInteraction as interactWithTextArea };

/** Focuses the element and dispatches the focus event. */
function applyFocusInteraction(element: WarTextArea) {
  element.focus();
  const ta = element.shadowRoot?.querySelector('textarea');
  ta?.dispatchEvent(new FocusEvent('focus', { bubbles: true, composed: true }));
}

/** Blurs the textarea and dispatches the blur event. */
function applyBlurInteraction(element: WarTextArea) {
  const ta = element.shadowRoot?.querySelector('textarea');
  if (ta) {
    ta.blur();
    ta.dispatchEvent(new FocusEvent('blur', { bubbles: true, composed: true }));
  }
}

/** Clicks the popup option whose label matches the request. */
function applyOptionInteraction(
  action: { type: "select-option"; label: string; },
  element: WarTextArea,
) {
  const target = action.label.trim().toLowerCase();
  const portalRoot = element.getPortalElement?.()?.shadowRoot;
  const roots = [element.shadowRoot, portalRoot].filter(
    (r): r is ShadowRoot => Boolean(r)
  );
  let matched: HTMLElement | undefined;
  for (const root of roots) {
    const options = root.querySelectorAll<HTMLElement>(
      '[role="option"], [role="menuitem"]'
    );
    matched = Array.from(options).find((opt) => (opt.textContent ?? '').toLowerCase().includes(target)
    );
    if (matched) break;
  }
  if (!matched) {
    throw new Error(
      `interactWithTextArea: no popup option matching "${action.label}"`
    );
  }
  matched.click();
}

/** Dispatches the requested key press on the textarea. */
function applyKeyInteraction(
  element: WarTextArea,
  action: { type: "key"; key: string; ctrlKey?: boolean; metaKey?: boolean; shiftKey?: boolean; altKey?: boolean; },
) {
  const ta = element.shadowRoot?.querySelector('textarea') ?? element;
  ta.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: action.key,
      ctrlKey: Boolean(action.ctrlKey),
      metaKey: Boolean(action.metaKey),
      shiftKey: Boolean(action.shiftKey),
      altKey: Boolean(action.altKey),
      bubbles: true,
      composed: true,
      cancelable: true,
    })
  );
}
