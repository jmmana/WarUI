import { defineWarElement } from '../../base/registration.js';
import { WarFab } from './war-fab.js';

/**
 * Registers an independent copy of the FAB as `<prefix>-fab`, so several apps or
 * versions can share a page. Safe to call again with the same prefix.
 */
export function registerWarFab(
  prefix: string,
  registry: CustomElementRegistry = customElements,
): string {
  if (!/^[a-z][a-z0-9-]*$/.test(prefix))
    throw new TypeError(`Invalid tag prefix: ${prefix}`);
  const tag = `${prefix}-fab`;
  if (registry.get(tag)) return tag;
  return defineWarElement('fab', class extends WarFab {}, { prefix, registry });
}
