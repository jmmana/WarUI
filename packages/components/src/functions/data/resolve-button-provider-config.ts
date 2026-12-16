import type { ResolvedButtonProviderConfig, WarButtonConfigDefaults } from '../../components/button/button-config.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { PROVIDER_TAGS } from '../../components/button/button-config.js';
import { WarConfigProvider } from '../../components/button/features/config-provider.js';
import { syncProviderObserver } from './sync-provider-observer.js';
import { resolveProviderElementConfig } from './resolve-provider-element-config.js';
import type { WarButtonDensity } from '../../components/button/button-layout.js';
import { isPlainObject } from '../../components/button/button-layout.js';

/**
 * Resolves cascading button defaults from `WarUIConfig`, `WarConfigProvider.button`,
 * and outer -> inner `<war-config-provider>` / `<war-ui-config>` ancestors.
 */
export function resolveButtonProviderConfig(
  host: Element,
): ResolvedButtonProviderConfig {
  const globalUi = WarUIConfig.get();
  const globalBtn = WarConfigProvider.button;
  const merged: WarButtonConfigDefaults = {
    ...(globalUi.density ? { density: globalUi.density } : {}),
    ...globalBtn,
  };

  const providers: Element[] = [];
  let node: Node | null =
    host.parentNode ?? (host as Partial<ShadowRoot>).host ?? null;
  while (node) {
    if (node.nodeType === 1) {
      const el = node as Element;
      if (
        PROVIDER_TAGS.has(el.localName) ||
        el.hasAttribute('data-war-density')
      ) {
        providers.push(el);
      }
    }
    node = node.parentNode ?? (node as Partial<ShadowRoot>).host ?? null;
  }

  for (const el of [...providers].reverse()) {
    syncProviderObserver(el);
    if (PROVIDER_TAGS.has(el.localName)) {
      resolveProviderElementConfig(merged, el);
    } else {
      const d = el.getAttribute('data-war-density')?.trim() as
        WarButtonDensity | undefined;
      if (d) merged.density = d;
    }
  }

  const hasGlobalCircleShape =
    merged.shape === 'circle' ||
    (isPlainObject(merged.shape) &&
      Object.values(merged.shape).includes('circle'));

  return {
    ...merged,
    hasGlobalCircleShape,
  };
}
