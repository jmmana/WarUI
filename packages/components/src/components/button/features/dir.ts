/**
 * Direction (`dir` on the button, `auto-dir-from-locale`, or a `[dir]`
 * ancestor): `data-dir`, the base `dir` and `war-direction-change`.
 */
import { setAttributeValue } from '../../../base/attributes.js';
import type { WarFeatureController } from '../../../base/features.js';
import { inheritedDirection } from '../../../base/inherited-direction.js';
import {
  emitButtonEvent,
  getButtonBase,
  getButtonRuntime,
  createAncestorObserver,
} from '../button-host.js';
import {
  getCanonicalLocale,
  getFirstStrongDirection,
  getLocaleDirection,
} from '../button-intl.js';
import type { WarButton } from '../war-button.js';

/** Resolves the direction from the own `dir`, the locale or the ancestors. */
export function resolveDirection(host: WarButton): 'ltr' | 'rtl' {
  const own = host.getAttribute('dir')?.trim().toLowerCase();
  const locale = getCanonicalLocale(host.locale);
  if (own === 'rtl' || own === 'ltr') return own;
  if (own === 'auto')
    return getFirstStrongDirection(
      host.label.trim() || host.textContent?.trim() || '',
    );
  if (host.autoDirFromLocale && locale) return getLocaleDirection(locale);
  return inheritedDirection(host) ?? 'ltr';
}

/** Stores the direction and reports a change after the first render. */
export function syncDirection(host: WarButton): void {
  const runtime = getButtonRuntime(host);
  const dir = resolveDirection(host);
  if (dir === (runtime.resolvedDir ?? 'ltr')) return;
  runtime.resolvedDir = dir;
  if (host.hasUpdated) emitButtonEvent(host, 'direction-change', { dir });
}

/** Follows ancestor directions and writes the direction marks. */
export function createController(host: WarButton): WarFeatureController {
  let stopObserving: (() => void) | undefined;
  return {
    hostConnected() {
      stopObserving = createAncestorObserver(host, ['dir'], () => {
        const runtime = getButtonRuntime(host);
        if (resolveDirection(host) !== (runtime.resolvedDir ?? 'ltr'))
          host.requestUpdate();
      });
    },
    hostDisconnected() {
      stopObserving?.();
    },
    willUpdate() {
      syncDirection(host);
    },
    updated() {
      const base = getButtonBase(host);
      const dir = getButtonRuntime(host).resolvedDir ?? 'ltr';
      setAttributeValue(base, 'data-dir', dir);
      setAttributeValue(
        base,
        'dir',
        host.getAttribute('dir') ||
          (host.autoDirFromLocale && getCanonicalLocale(host.locale))
          ? dir
          : undefined,
      );
    },
  };
}
