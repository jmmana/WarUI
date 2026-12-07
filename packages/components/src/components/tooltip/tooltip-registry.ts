import { WarTooltip } from './war-tooltip.js';
import { tooltipTesting } from './tooltip-testing.js';

/** Registers an isolated copy of the tooltip under another tag (micro-frontends, side-by-side versions). */
export function registerTooltipAs(
  tag: string,
  registry: CustomElementRegistry = customElements,
): CustomElementConstructor {
  const existing = registry.get(tag);
  if (existing) return existing;
  registry.define(tag, class extends WarTooltip {});
  return registry.get(tag)!;
}

/** Test helpers: tooltipTesting plus a named interaction runner. */
export const warTestUtils = {
  ...tooltipTesting,
  interact(
    target: HTMLElement,
    action: 'hover' | 'leave' | 'focus' | 'blur',
  ): void {
    tooltipTesting[action](target);
  },
};
