import {
  applyCopyButtonBinding,
  type WarCopyButtonBinding,
} from './framework.js';
import type {
  WarCopyButton,
  WarCopyResult,
  WarCopyState,
} from './war-copy-button.js';

export interface WarCopyButtonTestState {
  value: string;
  state: WarCopyState;
  size: string;
  format: string;
  disabled: boolean;
  loading: boolean;
  ariaLabel: string | null;
  buttonText: string;
}

/** Applies a public binding model onto a `<war-copy-button>` and waits for update completion. */
export async function setCopyButtonData(
  element: WarCopyButton,
  model: WarCopyButtonBinding,
): Promise<void> {
  applyCopyButtonBinding(element, model);
  await element.updateComplete;
}

/** Reads the public, accessible state of a `<war-copy-button>` without coupling to internal markup. */
export function readCopyButton(element: WarCopyButton): WarCopyButtonTestState {
  const button = element.shadowRoot?.querySelector<HTMLButtonElement>(
    'button, [role="button"]',
  );
  return {
    value: element.value,
    state: element.state,
    size: element.size,
    format: element.format,
    disabled: element.disabled || Boolean(button?.disabled),
    loading: element.loading,
    ariaLabel:
      button?.getAttribute('aria-label') ?? element.getAttribute('label'),
    buttonText: (button?.textContent ?? element.textContent ?? '').trim(),
  };
}

/** Triggers a public user interaction (`copy` or `reset`) on `<war-copy-button>`. */
export async function interactCopyButton(
  element: WarCopyButton,
  action: 'copy' | 'click' | 'reset' = 'copy',
): Promise<WarCopyResult | void> {
  if (action === 'reset') {
    element.reset({ count: true });
    await element.updateComplete;
    return;
  }
  if (action === 'click') {
    const button = element.shadowRoot?.querySelector<HTMLButtonElement>(
      'button, [role="button"]',
    );
    button?.click();
    await element.updateComplete;
    return;
  }
  const result = await element.copy();
  await element.updateComplete;
  return result;
}

/** Framework-agnostic test utilities namespace (`warCopyTestUtils`). */
export const warCopyTestUtils = Object.freeze({
  setData: setCopyButtonData,
  read: readCopyButton,
  interact: interactCopyButton,
});
