import { applyCollectA11yIssues } from './autocomplete-a11y-issues.js';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import type { AutocompleteHost } from './autocomplete-host.js';
import { autoCompleteSafeLocale } from './autocomplete-i18n.js';
import { autoCompleteTypeToJump } from './autocomplete-keys.js';

/** Executes applyResetQuery for WarAutocomplete. */
export function applyResetQuery(host: AutocompleteHost): void {
  host.typed = false;
  host.model.setInputValue('', { emitEvent: false });
}

/** Executes applyMultiChoose for WarAutocomplete. */
export function applyMultiChoose(host: AutocompleteHost, option: OptionItem<unknown>): void {
  const value = host.optionModel.committedOf(option);
  if (host.multiModel.has(value)) {
    if (host.toggleOnReselect) host.multiModel.deselect(value);
  } else host.multiModel.select(value);
  if (host.clearQueryOnSelect) host.applyResetQuery();
  if (host.closeOnPick) host.setOpen(false);
  host.input?.focus();
  host.requestUpdate();
}

/** Executes isGroupingReady for WarAutocomplete. */
export function isGroupingReady(): boolean {
  return true;
}

/** Executes applyJumpTo for WarAutocomplete. */
export function applyJumpTo(host: AutocompleteHost, char: string): void {
  clearTimeout(host.jumpTimer);
  host.jumpBuffer += char;
  host.jumpTimer = setTimeout(() => {
    host.jumpBuffer = '';
  }, host.typeaheadTimeout);
  const labels = host.results.map((o) => o.label);
  const at = autoCompleteTypeToJump(
    labels,
    host.tracker.index,
    host.jumpBuffer,
    host.typeaheadMatcher,
    (t) =>
      host.ignoreDiacritics
        ? t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
        : t.toLowerCase(),
  );
  if (at < 0) return;
  if (!host.open) host.setOpen(true);
  host.tracker.setActiveIndex(at);
  host.emit('type-to-jump', { buffer: host.jumpBuffer, index: at });
  host.requestUpdate();
}

/** Executes getA11yState for WarAutocomplete. */
export function getA11yState(host: AutocompleteHost): { role: string | null; expanded: string | null; controls: string | null; activeDescendant: string | null; autocomplete: string | null; name: string; issues: { rule: string; message: string }[]; } {
  const root = host.shadowRoot;
  const input = root?.querySelector<HTMLInputElement>('[part=input]');
  const issues: { rule: string; message: string }[] = [];
  const attr = (n: string): string | null => input?.getAttribute(n) ?? null;
  const name =
    attr('aria-label') ??
    root?.querySelector('label[for]')?.textContent.trim() ??
    '';
  applyCollectA11yIssues(host, issues, input, attr, name);
  return {
    role: attr('role'),
    expanded: attr('aria-expanded'),
    controls: attr('aria-controls'),
    activeDescendant: attr('aria-activedescendant'),
    autocomplete: attr('aria-autocomplete'),
    name,
    issues,
  };
}

/** Executes applyPartStyles for WarAutocomplete. */
export function applyPartStyles(host: AutocompleteHost): void {
  for (const el of host.styledParts) el.removeAttribute('style');
  host.styledParts.clear();
  for (const [part, rules] of Object.entries(host.styles ?? {}))
    for (const el of host.shadowRoot?.querySelectorAll<HTMLElement>(
      `[part~="${part}"]`,
    ) ?? []) {
      for (const [prop, value] of Object.entries(rules))
        el.style.setProperty(
          prop.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
          value,
        );
      host.styledParts.add(el);
    }
}

/** Executes getResolvedLocale for WarAutocomplete. */
export function getResolvedLocale(host: AutocompleteHost): string {
  return autoCompleteSafeLocale(host.locale);
}

/** Executes isBrowserAutofill for WarAutocomplete. */
export function isBrowserAutofill(host: AutocompleteHost, event: InputEvent): boolean {
  const type = event.inputType;
  return (
    type === 'insertReplacementText' ||
    (type === undefined && event.isTrusted)
  );
}

/** Computes isCoarsePointer for WarAutocomplete. */
export function isCoarsePointer(): boolean {
  return (
    typeof matchMedia === 'function' &&
    matchMedia('(pointer: coarse)').matches
  );
}

/** Computes getEffectiveAutofill for WarAutocomplete. */
export function getEffectiveAutofill(host: AutocompleteHost): 'none' | 'inline' | 'ghost' {
  return host.touchAutofill !== 'same' && host.coarsePointer
    ? host.touchAutofill
    : host.autofill;
}

/** Computes isRtl for WarAutocomplete. */
export function isRtl(host: AutocompleteHost): boolean {
  if (host.dir === 'rtl') return true;
  if (host.dir === 'ltr') return false;
  return (
    typeof getComputedStyle === 'function' &&
    getComputedStyle(host).direction === 'rtl'
  );
}

/** Executes canAcceptGhostKey for WarAutocomplete. */
export function canAcceptGhostKey(host: AutocompleteHost, key: string): boolean {
  const mapped = host.isRtl
    ? key === 'ArrowLeft'
      ? 'ArrowRight'
      : key === 'ArrowRight'
        ? ''
        : key
    : key;
  return host.ghostAcceptKeys.includes(mapped);
}

/** Executes applyDropTag for WarAutocomplete. */
export function applyDropTag(host: AutocompleteHost, to: number): void {
  const from = host.dragFrom;
  host.dragFrom = -1;
  if (from < 0 || from === to) return;
  if (host.multiModel.reorder(from, to)) {
    host.emit('tag-reorder', { oldIndex: from, newIndex: to });
    host.requestUpdate();
  }
}

/** Executes setOverflowPopup for WarAutocomplete. */
export function setOverflowPopup(host: AutocompleteHost, open: boolean): void {
  if (open === host.overflowPopupOpen) return;
  host.overflowPopupOpen = open;
  host.emit(open ? 'overflow-popup-open' : 'overflow-popup-close', {});
}
