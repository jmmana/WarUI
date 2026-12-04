import { applyBadgeBinding, type WarBadgeBinding } from './framework.js';
import type { WarBadge, WarBadgeChangeDetail } from './war-badge.js';

/** The public actions a test can run without touching internal markup. */
export type WarBadgeTestAction =
  | 'increment'
  | 'decrement'
  | 'reset'
  | 'clear'
  | 'dismiss'
  | 'restore';

export interface WarBadgeTestResult {
  /** What the method returned: the new count or whether anything changed. */
  result: number | boolean;
  /** Detail of the synchronous `war-change` event, when one was sent. */
  change?: WarBadgeChangeDetail;
}

export interface WarBadgeTestState {
  value: number | undefined;
  dismissed: boolean;
  disabled: boolean;
  text: string;
}

/** Applies a public model and waits for the badge to settle. */
export async function setBadgeData(
  element: WarBadge,
  model: WarBadgeBinding,
): Promise<void> {
  applyBadgeBinding(element, model);
  await element.updateComplete;
}

/** Runs a public action and reports the result and the `war-change` detail. */
export function interactWithBadge(
  element: WarBadge,
  action: WarBadgeTestAction,
  amount?: number,
): WarBadgeTestResult {
  let change: WarBadgeChangeDetail | undefined;
  const capture = (event: Event): void => {
    change = (event as CustomEvent<WarBadgeChangeDetail>).detail;
  };
  element.addEventListener('war-change', capture);
  try {
    const result =
      action === 'increment' || action === 'decrement'
        ? element[action](amount)
        : element[action]();
    return change ? { result, change } : { result };
  } finally {
    element.removeEventListener('war-change', capture);
  }
}

/** Reads the public state of a badge. */
export function readBadge(element: WarBadge): WarBadgeTestState {
  return {
    value: element.value,
    dismissed: element.dismissed,
    disabled: element.disabled,
    text: element.text,
  };
}
