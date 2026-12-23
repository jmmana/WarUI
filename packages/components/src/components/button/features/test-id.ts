/** Test ids (`test-id`): `data-testid` (or the provider's attribute) on the base, icon, spinner and label. */
import type { WarFeatureController } from '../../../base/features.js';
import { getButtonRuntime } from '../button-host.js';
import type { WarButton } from '../war-button.js';

const PARTS = [
  ['[part="base"]', ''],
  ['[part="icon"]', '-icon'],
  ['[part="spinner"]', '-spinner'],
  ['[part="label"]', '-label'],
] as const;

const NAMES = new WeakMap<WarButton, string>();

/** Writes the test id attributes, removing the ones of a previous attribute name. */
export function syncTestId(host: WarButton): void {
  const name = getButtonRuntime(host).provider?.testIdAttribute ?? 'data-testid';
  const previous = NAMES.get(host);
  for (const [selector, suffix] of PARTS) {
    const node = host.renderRoot?.querySelector(selector);
    if (previous) node?.removeAttribute(previous);
    if (host.testId) node?.setAttribute(name, `${host.testId}${suffix}`);
  }
  if (host.testId) NAMES.set(host, name);
  else NAMES.delete(host);
}

/** Keeps the test ids on every render. */
export function createController(host: WarButton): WarFeatureController {
  return { updated: () => syncTestId(host) };
}
