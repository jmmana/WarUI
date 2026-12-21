import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { AutocompleteHost } from './autocomplete-host.js';
import { getDescribedBy } from './autocomplete-form-state.js';

/** Commits the composed text and forwards it to the source. */
export function handleCompositionEnd(
  host: AutocompleteHost,
  e: CompositionEvent,
): void {
  const text = (e.target as HTMLInputElement).value;
  host.model.compositionEnd(text);
  host.source?.input(text);
}

/** Scrolls, expands, prefetches or opens when the input gains focus. */
export function handleInputFocus(host: AutocompleteHost): void {
  if (host.scrollIntoViewOnFocus && !host.inSheetMode)
    host.scrollIntoView({ block: 'center', behavior: 'smooth' });
  if (host.expandOnInputFocus && host.sheetDetents?.length)
    host.setDetent(host.sheetDetents.length - 1);
  if (host.prefetchOnFocus) host.prefetch();
  if (host.openOnFocus && !host.open) host.setOpen(true);
}

/** Renders the combobox input element. */
export function renderComboInput(
  host: AutocompleteHost,
  listId: string,
  active: OptionItem<unknown> | undefined,
) {
  return html`
      <input
        part="input"
        data-testid=${ifDefined(host.testId ? `${host.testId}-input` : undefined)}
        class=${host.classNames?.input ?? ''}
        id="${host.uid}-input"
        type="text"
        role="combobox"
        autocomplete=${host.sensitive ? 'off' : host.nativeAutocomplete}
        inputmode=${ifDefined(host.keyboardMode)}
        enterkeyhint=${ifDefined(host.enterAction ?? (host.source ? 'search' : undefined))}
        autocapitalize=${ifDefined(host.autoCapitalize)}
        autocorrect=${ifDefined(host.autoCorrect)}
        spellcheck=${String(host.sensitive ? false : host.spellCheck)}
        maxlength=${ifDefined(host.maxQueryLength)}
        aria-autocomplete=${host.ariaAutocomplete}
        aria-haspopup=${host.popupRole}
        aria-expanded=${String(host.open)}
        aria-busy=${ifDefined(host.requestPending ? 'true' : undefined)}
        aria-controls=${listId}
        aria-activedescendant=${ifDefined(host.open && active ? host.activeDescendant(active) : undefined)}
        aria-label=${ifDefined(host.label || undefined)}
        aria-required=${ifDefined(host.required ? 'true' : undefined)}
        .value=${host.model.inputValue}
        placeholder=${host.placeholder}
        ?disabled=${host.disabled}
        ?readonly=${host.inputReadOnly}
        aria-invalid=${ifDefined(host.inputInvalid ? 'true' : undefined)}
        aria-describedby=${ifDefined(getDescribedBy(host))}
        aria-errormessage=${ifDefined(host.shownError ? `${host.uid}-error` : undefined)}
        aria-description=${ifDefined(host.inputDescription || undefined)}
        @input=${host.handleInput}
        @paste=${host.handlePasteEvent}
        @keydown=${host.onKeydown}
        @compositionstart=${() => host.model.compositionStart()}
        @compositionend=${(e: CompositionEvent) => handleCompositionEnd(host, e)}
        @focus=${() => handleInputFocus(host)}
        @click=${() =>
          host.setOpen(host.clickToggle && host.open ? false : true)}
      />
  `;
}
