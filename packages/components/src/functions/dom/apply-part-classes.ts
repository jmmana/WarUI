import type { WarButtonClasses } from '../../components/button/button-parts.js';
import { PART_SELECTORS } from '../../components/button/button-parts.js';
import { parsePartTokens } from './parse-part-tokens.js';

/** Merges consumer classes onto the internal parts without touching library ones. */
export function applyPartClasses(
  root: ShadowRoot,
  next: WarButtonClasses | undefined,
  previous: WarButtonClasses | undefined,
): void {
  for (const slot of Object.keys(
    PART_SELECTORS,
  ) as (keyof WarButtonClasses)[]) {
    const node = root.querySelector(PART_SELECTORS[slot]);
    if (!node) continue;
    node.classList.remove(...parsePartTokens(previous?.[slot]));
    node.classList.add(...parsePartTokens(next?.[slot]));
  }
}
