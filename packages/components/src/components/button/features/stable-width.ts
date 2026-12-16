/**
 * Stable width (`stable-width`: `true`/`lock` keeps the first measured width;
 * a list of strings reserves the width of the longest candidate label).
 */
import { css, html } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import {
  featureModule,
  loadFeature,
  type WarFeatureController,
} from '../../../base/features.js';
import { getButtonBase, setBaseStyles } from '../button-host.js';
import type { WarButton } from '../war-button.js';
import type * as FullWidth from './full-width.js';

export const styles = css`
  @layer war.components {
    [part='label'][data-stable-candidates] {
      display: inline-grid;
      align-items: center;
    }

    [part='label'][data-stable-candidates] [part='label-slot'] {
      grid-area: 1 / 1;
      min-inline-size: 0;
      overflow: inherit;
      text-overflow: inherit;
      white-space: inherit;
    }

    [part='label-candidate'] {
      grid-area: 1 / 1;
      visibility: hidden;
      block-size: 0;
      overflow: hidden;
      white-space: nowrap;
      pointer-events: none;
    }
  }
`;

const LOCKED = new WeakMap<WarButton, number>();

/** True when the button fills its container, so its width needs no keeping. */
export function isFullWidthButton(host: WarButton): boolean {
  return (
    featureModule<typeof FullWidth>(host, 'fullWidth')?.isFullWidth(host) ??
    false
  );
}

/** The candidate labels whose width is reserved, unless the button fills its container. */
export function getCandidates(host: WarButton): string[] {
  return Array.isArray(host.stableWidth) && !isFullWidthButton(host)
    ? host.stableWidth.filter((candidate) => typeof candidate === 'string')
    : [];
}

/** Wraps the label body with the hidden candidates that reserve the width. */
export function renderCandidates(host: WarButton, body: unknown): unknown {
  const candidates = getCandidates(host);
  if (!candidates.length) return body;
  return html`<span part="label-slot">${body}</span>${candidates.map(
      (candidate) =>
        html`<span part="label-candidate" aria-hidden="true">${candidate}</span>`,
    )}`;
}

/** Forgets the locked width so the next update measures again. */
export function updateStableWidth(host: WarButton): void {
  LOCKED.delete(host);
  host.requestUpdate();
}

/** Measures and keeps the width, and marks the label when candidates are used. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'label');
  return {
    hostConnected() {
      void host.ownerDocument.fonts?.ready?.then(() => {
        if (host.isConnected) updateStableWidth(host);
      });
    },
    willUpdate(changed) {
      for (const prop of ['size', 'density', 'shape', 'iconSize', 'stableWidth'])
        if (changed.has(prop)) LOCKED.delete(host);
    },
    updated() {
      const base = getButtonBase(host);
      const full = isFullWidthButton(host);
      if (
        (host.stableWidth === true || host.stableWidth === 'lock') &&
        !full &&
        !(host.block || host.fullWidth === true) &&
        !LOCKED.has(host) &&
        base
      ) {
        const width = base.getBoundingClientRect().width;
        if (width > 0) LOCKED.set(host, width);
      }
      const locked = full ? undefined : LOCKED.get(host);
      setBaseStyles(host, 'stableWidth', {
        'min-inline-size': locked ? `${locked}px` : undefined,
      });
      setAttributeValue(
        base?.querySelector('[part=label]'),
        'data-stable-candidates',
        getCandidates(host).length > 0,
      );
    },
  };
}
