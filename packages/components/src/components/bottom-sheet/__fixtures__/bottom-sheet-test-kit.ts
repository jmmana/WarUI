import { WarUITestMode } from '../../../base/dev-warn.js';
import '../war-bottom-sheet.js';
import type { WarBottomSheet } from '../war-bottom-sheet.js';

/** Turns transitions off for the tests. */
export function enableInstantTransitions(): void {
  WarUITestMode.instantTransitions = true;
}

/** Waits for lazy features and re-renders to finish. */
export async function settle(sheet: WarBottomSheet): Promise<void> {
  for (let round = 0; round < 4; round++) {
    await sheet.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
}

/** Creates a connected bottom sheet with the given properties. */
export async function makeSheet(
  props: Partial<WarBottomSheet> = {},
  inner = '<p>Body</p>',
): Promise<WarBottomSheet> {
  const sheet = document.createElement('war-bottom-sheet');
  Object.assign(sheet, props);
  sheet.innerHTML = inner;
  document.body.append(sheet);
  await settle(sheet);
  return sheet;
}
