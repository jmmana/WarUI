import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { html } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { getAutoCompletePseudo } from './autocomplete-constants.js';
import type { AutocompleteHost } from './autocomplete-host.js';
import { renderAutoCompleteHtml } from './autocomplete-security.js';
import { autoCompleteHighlightText } from './autocomplete-templates.js';

/** Computes getEffectiveLoadMode for WarAutocomplete. */
export function getEffectiveLoadMode(host: AutocompleteHost): 'scroll' | 'button' {
  if (
    host.loadMode === 'scroll' &&
    host.autoLoadPageLimit &&
    host.autoPages >= host.autoLoadPageLimit
  )
    return 'button';
  return host.loadMode;
}

/** Executes loadNearEnd for WarAutocomplete. */
export function loadNearEnd(host: AutocompleteHost, list: HTMLElement): void {
  if (getEffectiveLoadMode(host) !== 'scroll' || !host.source?.hasMore) return;
  const left = list.scrollHeight - list.scrollTop - list.clientHeight;
  if (left <= host.loadThreshold && !host.source.loadingMoreItems) {
    host.autoPages++;
    const top = list.scrollTop;
    host.source.loadMore();
    if (host.preserveScrollOnLoad)
      void host.updateComplete.then(() => {
        if (!host.virtualActive && list.scrollTop !== top)
          list.scrollTop = top;
      });
    if (host.autoLoadPageLimit && host.autoPages >= host.autoLoadPageLimit)
      host.requestUpdate();
  }
}

/** Executes renderLabel for WarAutocomplete. */
export function renderLabel(host: AutocompleteHost, option: OptionItem<unknown>): unknown {
  if (host.renderMode === 'html') {
    if (host.htmlCacheFor !== host.htmlSanitizer) {
      host.htmlCache.clear();
      host.htmlCacheFor = host.htmlSanitizer;
    }
    const rendered = renderAutoCompleteHtml(option.label, {
      renderMode: 'html',
      htmlSanitizer: host.htmlSanitizer,
      cache: host.htmlCache,
    });
    if (rendered.mode === 'html') return unsafeHTML(rendered.value);
  }
  const custom =
    host.highlight && host.highlighter
      ? host.highlighter(option.label, host.model.inputValue)
      : undefined;
  const ranges = custom
    ? custom.map((r): [number, number] => [r[0], r[1]])
    : host.highlight
      ? host.matchRanges.get(option.id)
      : undefined;
  const text = host.pseudoLocale
    ? getAutoCompletePseudo(option.label)
    : option.label;
  const body =
    !ranges || ranges.length === 0 || host.pseudoLocale
      ? text
      : autoCompleteHighlightText(option.label, ranges);
  return host.isolateBidi ? html`<bdi>${body}</bdi>` : body;
}

/** Builds the inline style for a virtualized option row. */
export function getOptionRowStyle(position?: { index: number; total: number; height?: number }) {
  return position
    ? position.height === undefined
      ? { boxSizing: 'border-box' }
      : {
          blockSize: `${position.height}px`,
          boxSizing: 'border-box',
          overflow: 'hidden',
        }
    : {};
}

/** Chooses the option unless the pointer moved past the tap tolerance. */
export function handleOptionClick(
  host: AutocompleteHost,
  e: MouseEvent,
  option: OptionItem<unknown>,
): void {
  const t = host.tapStart;
  host.tapStart = undefined;
  if (
    t &&
    e.detail !== 0 &&
    Math.hypot(e.clientX - t.x, e.clientY - t.y) > host.tapMoveTolerance
  )
    return;
  host.choose(option);
}

/** Highlights the hovered option. */
export function handleOptionHover(
  host: AutocompleteHost,
  option: OptionItem<unknown>,
  results: readonly OptionItem<unknown>[],
  isActive: boolean,
): void {
  if (!isActive && !option.disabled) {
    host.tracker.setActiveIndex(results.indexOf(option));
    host.requestUpdate();
  }
}

/** Executes renderOption for WarAutocomplete. */
export function renderOption(host: AutocompleteHost, option: OptionItem<unknown>, results: readonly OptionItem<unknown>[], active: OptionItem<unknown> | undefined, position?: { index: number; total: number; height?: number },) {
  const isActive = active?.id === option.id;
  return html`<div
    style=${styleMap(getOptionRowStyle(position))}
    aria-setsize=${ifDefined(position ? String(position.total) : undefined)}
    aria-posinset=${ifDefined(position ? String(position.index + 1) : undefined)}
    part=${`${isActive ? 'option option-active' : 'option'}${host.optionParts(option)}`}
    class=${classMap({ [host.classNames?.option ?? '']: Boolean(host.classNames?.option), [host.getOptionClass?.(option.item, { active: isActive, selected: host.isSelected(option), disabled: Boolean(option.disabled) }) ?? '']: Boolean(host.getOptionClass) })}
    data-testid=${ifDefined(host.testId ? `${host.testId}-option-${String(option.value)}` : undefined)}
    data-active=${ifDefined(isActive ? '' : undefined)}
    data-selected=${ifDefined(host.isSelected(option) ? '' : undefined)}
    data-disabled=${ifDefined(option.disabled ? '' : undefined)}
    role=${host.ariaPopup === 'grid' ? 'row' : host.ariaPopup === 'dialog' ? 'button' : 'option'}
    id=${host.optionDomId(option)}
    title=${ifDefined(host.truncate ? option.label : undefined)}
    aria-selected=${String(host.isSelected(option))}
    aria-disabled=${ifDefined(option.disabled ? 'true' : undefined)}
    @mousedown=${(e: Event) => e.preventDefault()}
    @pointerdown=${(e: PointerEvent) => {
      host.tapStart = { x: e.clientX, y: e.clientY };
    }}
    @click=${(e: MouseEvent) => handleOptionClick(host, e, option)}
    @mousemove=${() => handleOptionHover(host, option, results, isActive)}
  >
    ${
      host.ariaPopup === 'grid'
        ? html`<div role="gridcell" part="option-cell">
            ${host.renderOptionContent(option)}
          </div>`
        : host.renderOptionContent(option)
    }
  </div>`;
}
