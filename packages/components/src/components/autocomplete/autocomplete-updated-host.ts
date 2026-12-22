import { autoCompleteLoadLocale } from './autocomplete-i18n.js';
import type { PropertyValues } from 'lit';
import type { AutocompleteHost } from './autocomplete-host.js';
import type { WarAutocomplete } from './war-autocomplete.js';
import { applyPartStyles } from './autocomplete-multi-overflow.js';
import { applyBindViewport } from './autocomplete-overlay-portal.js';
import { autocompleteSurface } from './autocomplete-surface-loader.js';

/** Applies the CSP nonce and loads the locale strings. */
export function syncNonceAndLocale(
  host: AutocompleteHost,
  changed: PropertyValues<WarAutocomplete>,
): void {
  if (changed.has('cspNonce') && host.cspNonce) {
    for (const style of host.renderRoot.querySelectorAll('style'))
      style.setAttribute('nonce', host.cspNonce);
  }
  if (changed.has('locale') && host.loadLocale) {
    void autoCompleteLoadLocale(host.locale, host.loadLocale).then((ok) => {
      if (ok) host.requestUpdate();
    });
  }
}

/** Releases the top layer when closed, applies part styles and hydrates the value. */
export function syncTopLayerAndHydration(
  host: AutocompleteHost,
  changed: PropertyValues<WarAutocomplete>,
): void {
  if (!host.open && host.portal !== 'inline') {
    const list =
      host.shadowRoot?.querySelector<HTMLElement>('[part=listbox]');
    // Without the code nothing was ever put in the top layer.
    if (list) autocompleteSurface.get()?.syncTopLayer(host, list, false);
  }
  if (changed.has('styles') || host.styles) applyPartStyles(host);
  if (
    !host.multiple &&
    host.resolveValue &&
    host.value !== '' &&
    host.value !== host.hydratedFor &&
    !host.optionModel.find(host.model.value)
  )
    host.applyHydration(host.value, host.resolveValue);
}

/** Sets the safe-area, mirror, motion and sheet attributes and variables. */
export function syncHostAttributes(host: AutocompleteHost): void {
  host.toggleAttribute('data-no-safe-area', !host.respectSafeArea);
  host.style.setProperty('--war-ac-mirror', host.mirrorIcons ? '-1' : '1');
  if (host.minInputWidth !== undefined)
    host.style.setProperty('--war-ac-min-input', `${host.minInputWidth}px`);
  host.toggleAttribute('data-respect-motion', host.respectReducedMotion);
  host.setAttribute('data-sheet-animation', host.sheetAnimation);
  host.style.setProperty(
    '--war-sheet-duration',
    `${host.sheetAnimationDuration}ms`,
  );
}

/** Binds the viewport and resolves pending values. */
export function syncViewportAndPending(host: AutocompleteHost): void {
  if (host.keyboardAware) applyBindViewport(host);
  else if (host.viewportOff) {
    host.viewportOff();
    host.viewportOff = undefined;
  }
  if (host.multiple && host.resolveValues)
    host.resolvePending(host.resolveValues);
}

/** Sets the test id and state attributes. */
export function syncStateAttributes(host: AutocompleteHost): void {
  if (host.testId) host.setAttribute('data-testid', host.testId);
  else host.removeAttribute('data-testid');
  host.toggleAttribute('data-open', host.open);
  host.toggleAttribute('data-loading', host.requestPending);
  host.toggleAttribute('data-invalid', host.inputInvalid);
  host.toggleAttribute('data-disabled', host.disabled);
  host.toggleAttribute(
    'data-filled',
    host.model.inputValue !== '' || host.selection.length > 0,
  );
}

/** Repositions when open and clears the placement when closed. */
export function syncPlacement(
  host: AutocompleteHost,
  changed: PropertyValues<WarAutocomplete>,
): void {
  if (host.open || (changed as Map<string, unknown>).has('open')) {
    if (host.open) host.reposition();
    else {
      host.removeAttribute('data-placement');
      host.removeAttribute('data-flipped');
    }
  }
}

/** Sets the touch target, z-index and list size variables. */
export function syncCssVariables(
  host: AutocompleteHost,
  changed: PropertyValues<WarAutocomplete>,
): void {
  if (changed.has('minTouchTarget')) {
    if (host.minTouchTarget === undefined)
      host.style.removeProperty('--war-autocomplete-touch');
    else
      host.style.setProperty(
        '--war-autocomplete-touch',
        `${host.minTouchTarget}px`,
      );
  }
  if (changed.has('zIndex')) {
    if (host.zIndex === undefined)
      host.style.removeProperty('--war-autocomplete-z');
    else host.style.setProperty('--war-autocomplete-z', String(host.zIndex));
  }
  if (changed.has('listMaxHeight') || changed.has('popupGap')) {
    const set = (name: string, value: number | undefined): void => {
      if (value === undefined || !(value >= 0))
        host.style.removeProperty(name);
      else host.style.setProperty(name, `${value}px`);
    };
    set('--war-autocomplete-max-height', host.listMaxHeight);
    set('--war-autocomplete-gap', host.popupGap);
  }
}
