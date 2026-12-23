/**
 * Accessible name and label text (`label`, a host `aria-label` or
 * `aria-labelledby`): the base `aria-label` with the badge, dot, description
 * and new-tab extras, and the label body while loading, armed or reporting.
 */
import { html } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import {
  featureModule,
  type WarFeatureController,
} from '../../../base/features.js';
import { getButtonBase, getButtonRuntime } from '../button-host.js';
import { getExplicitName, getLoadingMode } from '../button-name.js';
import type { WarButton } from '../war-button.js';
import type * as Badge from './badge.js';
import type * as NewTabIndicator from './new-tab-indicator.js';
import type * as StableWidth from './stable-width.js';

/** The label body: loading text, confirm text, feedback text or the slots. */
export function renderBody(host: WarButton): unknown {
  const runtime = getButtonRuntime(host);
  const body =
    getLoadingMode(host) === 'replace' && host.loadingText
      ? host.loadingText
      : runtime.armed
        ? host.confirmText
        : runtime.feedbackText ||
          html`<slot name="label"><slot></slot></slot>`;
  return (
    featureModule<typeof StableWidth>(host, 'stableWidth')?.renderCandidates(
      host,
      body,
    ) ?? body
  );
}

/** The base `aria-label`: the explicit name and its spoken extras. */
export function getAccessibleLabel(host: WarButton): string | undefined {
  const name = getExplicitName(host);
  if (!name) return undefined;
  return [
    name,
    featureModule<typeof Badge>(host, 'badge')?.getBadgeText(host)?.spoken,
    host.dot ? host.dotLabel : undefined,
    host.descriptionPlacement && !host.describeDescription
      ? host.description
      : undefined,
    featureModule<typeof NewTabIndicator>(host, 'newTabIndicator')?.isNewTab(host)
      ? host.newTabText
      : undefined,
  ]
    .filter(Boolean)
    .join(', ');
}

/** Writes the base `aria-label`. */
export function createController(host: WarButton): WarFeatureController {
  return {
    updated() {
      setAttributeValue(
        getButtonBase(host),
        'aria-label',
        getAccessibleLabel(host),
      );
    },
  };
}
