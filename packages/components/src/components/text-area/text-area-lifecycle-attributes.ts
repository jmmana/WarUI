import { syncScopedInheritance, applyThemeMutationObserver, syncDynamicStyles } from './text-area-theming.js';
import { syncFormFallbackBinding } from './text-area-form-integration.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Attribute names that record an explicit author choice, with the flag each one sets. */
const EXPLICIT_ATTRIBUTE_FLAGS = new Map<string, string>([
  ['spellcheck', 'isSpellcheckSet'],
  ['autocorrect', 'isAutocorrectSet'],
  ['autocapitalize', 'isAutocapitalizeSet'],
  ['autocomplete', 'isAutocompleteSet'],
  ['rows', 'isRowsExplicitlySet'],
  ['auto-grow', 'isAutoGrowExplicitlySet'],
  ['max-rows', 'isMaxRowsExplicitlySet'],
  ['wrap', 'isWrapExplicitlySet'],
  ['line-numbers', 'isLineNumbersExplicitlySet'],
  ['copy-button', 'isCopyButtonExplicitlySet'],
  ['tab-behavior', 'isTabBehaviorExplicitlySet'],
  ['show-count', 'isShowCountExplicitlySet'],
  ['attachable', 'isAttachableExplicitlySet'],
  ['font-family', 'isFontFamilyExplicitlySet'],
  ['max-length', 'isMaxLengthExplicitlySet'],
]);

/** Constructor defaults that Lit writes back as attributes on the first update. */
const REFLECTED_DEFAULTS = new Map<string, string>([
  ['wrap', 'soft'],
  ['tab-behavior', 'focus'],
  ['autocapitalize', 'sentences'],
]);

/** Records which attributes the author set explicitly, before Lit applies the change. @exception default-path */
export function syncExplicitAttributeFlag(
  host: WarTextAreaHost,
  name: string,
  newValue: string | null,
): void {
  // A default reflected by the first update is not an author choice.
  if (host.isReflectingDefaults && REFLECTED_DEFAULTS.get(name) === newValue) return;
  const flag = EXPLICIT_ATTRIBUTE_FLAGS.get(name);
  if (flag) (host as unknown as Record<string, boolean>)[flag] = newValue !== null;
  if (name === 'density' && (!host.isConnected || host.hasUpdated)) {
    host.isDensityExplicitlySet = newValue !== null;
  }
}

/** Re-syncs theme, style and form bindings when a connected host changes one of their attributes. @exception default-path */
export function syncConnectedAttributeEffects(host: WarTextAreaHost, name: string): void {
  if (!host.isConnected) return;
  if (name === 'data-theme-owner') {
    syncScopedInheritance(host);
    applyThemeMutationObserver(host);
  }
  if (name === 'theme' || name === 'nonce') {
    syncScopedInheritance(host);
    syncDynamicStyles(host);
  }
  if (name === 'form') syncFormFallbackBinding(host);
}
