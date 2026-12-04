import type { WarCollapse, WarCollapseToggleDetail } from './war-collapse.js';
import { applyCollapseBinding, type WarCollapseBinding } from './framework.js';

/** Applies a public model and waits for the element to settle. Works with refs from any framework. */
export async function setCollapseData(
  element: WarCollapse,
  model: WarCollapseBinding,
): Promise<void> {
  applyCollapseBinding(element, model);
  await element.updateComplete;
}

/** Operates the trigger like a user would and returns the requested change, or undefined when nothing was requested. */
export function interactWithCollapse(
  element: WarCollapse,
): WarCollapseToggleDetail | undefined {
  let detail: WarCollapseToggleDetail | undefined;
  const capture = (event: HTMLElementEventMap['war-before-toggle']) => {
    detail = event.detail;
  };
  element.addEventListener('war-before-toggle', capture);
  try {
    element.triggerButton?.click();
    return detail;
  } finally {
    element.removeEventListener('war-before-toggle', capture);
  }
}

/** Reads the public, accessible state: expanded flag, name and disabled state. */
export function readCollapseState(element: WarCollapse): {
  open: boolean;
  disabled: boolean;
  name: string;
} {
  const trigger = element.triggerButton;
  return {
    open: trigger?.getAttribute('aria-expanded') === 'true',
    disabled: trigger?.disabled ?? element.disabled === true,
    name: element.getItemState().name,
  };
}
