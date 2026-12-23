/**
 * Inverse surfaces (`inverse`, or an inverse ancestor such as
 * `[data-war-inverse]`): on-dark tokens and the `data-inverse` mark.
 */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import type { WarFeatureController } from '../../../base/features.js';
import { getButtonBase, createAncestorObserver } from '../button-host.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    [part='base'][data-inverse] {
      --war-button-focus-ring-color: var(--war-color-surface);
      --_inv-tint: color-mix(
        in srgb,
        var(--_btn-color) 35%,
        var(--war-color-surface)
      );
      --_inv-soft-bg: color-mix(
        in srgb,
        var(--war-color-surface) 16%,
        transparent
      );
    }

    [part='base'][data-inverse][data-variant='solid'] {
      --_btn-bg: var(--war-color-surface);
      --_btn-fg: var(--_btn-color);
      --_btn-border: var(--war-color-surface);
    }

    [part='base'][data-inverse][data-variant='tonal'] {
      --_btn-bg: var(--_inv-soft-bg);
      --_btn-fg: var(--war-color-surface);
      --_btn-border: color-mix(
        in srgb,
        var(--war-color-surface) 24%,
        transparent
      );
    }

    [part='base'][data-inverse][data-variant='outlined'] {
      --_btn-bg: transparent;
      --_btn-fg: var(--_inv-tint);
      --_btn-border: var(--_inv-tint);
    }

    [part='base'][data-inverse][data-variant='ghost'],
    [part='base'][data-inverse][data-variant='link'] {
      --_btn-bg: transparent;
      --_btn-fg: var(--_inv-tint);
      --_btn-border: transparent;
    }

    [part='base'][data-inverse][data-variant='elevated'] {
      --_btn-bg: color-mix(
        in srgb,
        var(--war-color-surface) 16%,
        var(--war-color-on-surface)
      );
      --_btn-fg: var(--war-color-surface);
      --_btn-border: color-mix(
        in srgb,
        var(--war-color-surface) 28%,
        transparent
      );
    }

    [part='base'][data-inverse][data-variant='gradient'] {
      --_btn-fg: var(--war-color-surface);
    }
  }
`;

/** The inverse setting inherited from the nearest ancestor that sets one. */
export function resolveAncestorInverse(host: WarButton): boolean {
  let node: Element | null = host.parentElement;
  while (node) {
    const inverse = node.getAttribute('data-war-inverse');
    if (inverse !== null) return inverse !== 'false';
    const surface = node.getAttribute('data-war-surface');
    if (surface === 'inverse' || surface === 'default')
      return surface === 'inverse';
    if (node.localName === 'war-card' && node.hasAttribute('inverse'))
      return node.getAttribute('inverse') !== 'false';
    const root = node.getRootNode();
    node =
      node.parentElement ?? (root instanceof ShadowRoot ? root.host : null);
  }
  return false;
}

/** True when the button renders on an inverse surface. */
export function isInverse(host: WarButton): boolean {
  return host.inverse ?? resolveAncestorInverse(host);
}

/** Watches inverse ancestors and writes `data-inverse`. */
export function createController(host: WarButton): WarFeatureController {
  let stopObserving: (() => void) | undefined;
  return {
    hostConnected() {
      let inherited = resolveAncestorInverse(host);
      stopObserving = createAncestorObserver(
        host,
        ['data-war-inverse', 'data-war-surface', 'inverse'],
        () => {
          const next = resolveAncestorInverse(host);
          if (next === inherited) return;
          inherited = next;
          host.requestUpdate();
        },
      );
    },
    hostDisconnected() {
      stopObserving?.();
    },
    updated() {
      setAttributeValue(getButtonBase(host), 'data-inverse', isInverse(host));
    },
  };
}
