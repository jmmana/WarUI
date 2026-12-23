import {
  applyButtonGroupBinding,
  type WarButtonGroupBinding,
} from './button-group-framework.js';
import type {
  WarButtonGroup,
  WarButtonGroupMenu,
} from './war-button-group.js';

/** Public actions a framework-agnostic test can run without touching internal markup. */
export type WarButtonGroupTestAction =
  | 'clear'
  | 'selectAll'
  | 'invert'
  | 'reset'
  | { type: 'click'; target: string | number }
  | { type: 'toggleMenu'; source?: WarButtonGroupMenu };

export interface WarButtonGroupTestResult {
  acted: boolean;
  selectedValues: readonly unknown[];
  pressedValues: readonly unknown[];
  openedMenu: WarButtonGroupMenu | null;
  detail?: unknown;
}

export interface WarButtonGroupTestItemState {
  label: string;
  value: string;
  pressed: boolean;
  disabled: boolean;
}

export interface WarButtonGroupTestState {
  label: string;
  mode: WarButtonGroup['mode'];
  selectedValues: readonly unknown[];
  pressedValues: readonly unknown[];
  disabled: boolean;
  readOnly: boolean;
  openedMenu: WarButtonGroupMenu | null;
  items: readonly WarButtonGroupTestItemState[];
}

function groupButtons(element: WarButtonGroup): HTMLElement[] {
  return [...element.children].filter(
    (child): child is HTMLElement =>
      child.localName === 'war-button' && !child.hasAttribute('slot'),
  );
}

function findTargetButton(
  element: WarButtonGroup,
  target: string | number,
): HTMLElement | undefined {
  const buttons = groupButtons(element);
  if (typeof target === 'number') return buttons[target];
  return buttons.find((button) => {
    const val = button.getAttribute('value');
    const label = button.getAttribute('label')?.trim() ?? button.textContent?.trim();
    return val === target || label === target;
  });
}

/** Applies a public model and waits for the button group and its items to settle. */
export async function setButtonGroupData(
  element: WarButtonGroup,
  model: WarButtonGroupBinding,
): Promise<void> {
  applyButtonGroupBinding(element, model);
  await element.updateComplete;
  const children = groupButtons(element) as (HTMLElement & {
    updateComplete?: Promise<unknown>;
  })[];
  const pending = children
    .map((child) => child.updateComplete)
    .filter((promise): promise is Promise<unknown> => promise !== undefined);
  await Promise.all(pending);
}

/** Runs a public interaction and reports the updated state and captured event detail. */
export function interactWithButtonGroup(
  element: WarButtonGroup,
  action: WarButtonGroupTestAction,
): WarButtonGroupTestResult {
  let detail: unknown;
  let acted = false;

  const eventName =
    typeof action === 'object' && action.type === 'toggleMenu'
      ? 'war-menu-toggle'
      : element.readOnly
        ? 'war-blocked'
        : element.mode === 'action' && typeof action === 'object'
          ? 'war-action'
          : element.controlled
            ? 'war-change-request'
            : 'war-change';

  const capture = (event: Event): void => {
    detail = (event as CustomEvent).detail;
    acted = true;
  };
  element.addEventListener(eventName, capture);
  try {
    if (action === 'clear') {
      acted = element.clear() || acted;
    } else if (action === 'selectAll') {
      acted = element.selectAll() || acted;
    } else if (action === 'invert') {
      acted = element.invert() || acted;
    } else if (action === 'reset') {
      acted = element.reset() || acted;
    } else if (action.type === 'toggleMenu') {
      const source = action.source ?? 'menu';
      if (element.openedMenu === source) {
        element.hideMenu();
      } else {
        element.showMenu(source);
      }
    } else {
      findTargetButton(element, action.target)?.click();
    }

    return applyInteractWithButton(detail, acted, element);
  } finally {
    element.removeEventListener(eventName, capture);
  }
}

/** Applies interact with button for interactWithButtonGroup. */
function applyInteractWithButton(detail: unknown, acted: boolean, element: WarButtonGroup): WarButtonGroupTestResult {
  return detail !== undefined
    ? {
      acted,
      selectedValues: element.selectedValues,
      pressedValues: element.pressedValues,
      openedMenu: element.openedMenu,
      detail,
    }
    : {
      acted,
      selectedValues: element.selectedValues,
      pressedValues: element.pressedValues,
      openedMenu: element.openedMenu,
    };
}

/** Reads the public, accessible state of a button group. */
export function readButtonGroup(
  element: WarButtonGroup,
): WarButtonGroupTestState {
  const items = groupButtons(element).map((button) => {
    const label =
      button.getAttribute('label')?.trim() || button.textContent?.trim() || '';
    const value = button.getAttribute('value') ?? label;
    const pressedAttr = button.getAttribute('pressed');
    return {
      label,
      value,
      pressed: pressedAttr !== null && pressedAttr !== 'false',
      disabled:
        button.hasAttribute('disabled') ||
        button.hasAttribute('soft-disabled') ||
        button.hasAttribute('loading'),
    };
  });

  return {
    label: element.label,
    mode: element.mode,
    selectedValues: element.selectedValues,
    pressedValues: element.pressedValues,
    disabled: element.disabled,
    readOnly: element.readOnly,
    openedMenu: element.openedMenu,
    items,
  };
}
