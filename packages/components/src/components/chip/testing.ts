import { applyChipBinding, type WarChipBinding } from './framework.js';
import type { WarChip } from './war-chip.js';

/** Public actions a framework-agnostic test can run without touching internal markup. */
export type WarChipTestAction =
  | 'click'
  | 'toggle'
  | 'remove'
  | 'pin'
  | 'toggleMenu';

export interface WarChipTestResult {
  acted: boolean;
  selected: boolean;
  pinned: boolean;
  detail?: unknown;
}

export interface WarChipTestState {
  label: string;
  value: string;
  selected: boolean;
  disabled: boolean;
  readonly: boolean;
  pinned: boolean;
  name: string;
  role: string;
}

/** Applies a public model and waits for the chip to settle. */
export async function setChipData(
  element: WarChip,
  model: WarChipBinding,
): Promise<void> {
  applyChipBinding(element, model);
  await element.updateComplete;
}

/** Runs a public interaction and reports the updated state and captured event detail. */
export function interactWithChip(
  element: WarChip,
  action: WarChipTestAction,
): WarChipTestResult {
  let detail: unknown;
  let acted = false;
  const eventName =
    action === 'remove'
      ? 'war-remove'
      : action === 'pin'
        ? 'war-pin'
        : action === 'toggleMenu'
          ? 'war-menu-toggle'
          : action === 'toggle'
            ? 'war-change'
            : 'war-click';

  const capture = (event: Event): void => {
    detail = (event as CustomEvent).detail;
    acted = true;
  };
  element.addEventListener(eventName, capture);
  try {
    if (action === 'remove') {
      element.shadowRoot?.querySelector<HTMLElement>('[part="remove"]')?.click();
    } else if (action === 'pin') {
      element.shadowRoot?.querySelector<HTMLElement>('[part="pin"]')?.click();
    } else if (action === 'toggleMenu') {
      element.shadowRoot
        ?.querySelector<HTMLElement>('[part="menu-button"]')
        ?.click();
    } else {
      (element.focusableControl ?? element).click();
    }
    return detail !== undefined
      ? { acted, selected: element.selected, pinned: element.pinned, detail }
      : { acted, selected: element.selected, pinned: element.pinned };
  } finally {
    element.removeEventListener(eventName, capture);
  }
}

/** Reads the public, accessible state of a chip. */
export function readChip(element: WarChip): WarChipTestState {
  const { name, role, selected, disabled, readonly } = element.itemState;
  return {
    label: element.label,
    value: element.resolvedValue,
    selected,
    disabled,
    readonly,
    pinned: element.pinned,
    name,
    role,
  };
}
