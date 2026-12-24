/**
 * Registers every element of the library: `import '@warlockcode/warui/all';`.
 * It is heavy on purpose; an app that wants one element imports that component.
 */
// First, so `<war-ui-config>` is the same element the root entry registers.
import { WarUIConfigElement } from './components/rating/rating-config.js';
import './all.generated.js';
import { WarConfigProvider } from './components/button/features/config-provider.js';

// These two files are not side effects of the package: taking the class keeps them.
for (const [tag, element] of [
  ['war-config-provider', WarConfigProvider],
  ['war-ui-config', WarUIConfigElement],
] as const)
  if (globalThis.customElements && !globalThis.customElements.get(tag))
    globalThis.customElements.define(tag, element);
