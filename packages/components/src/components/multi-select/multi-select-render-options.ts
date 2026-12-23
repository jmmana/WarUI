import type { MultiSelectHost } from './multi-select-host.js';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { multiSelectInitials } from './ms-option-view.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { onOptionPointerDown, handleOptionPointerMove, handleOptionClick } from './multi-select-pointer.js';

/** Executes bulkPressed for WarMultiSelect. */
export function bulkPressed(host: MultiSelectHost): string {
  const state = host.bulk().state('visible');
  return state === 'some' ? 'mixed' : String(state === 'all');
}

/** Executes unresolvedMark for WarMultiSelect. */
export function unresolvedMark(host: MultiSelectHost, value: unknown): string | undefined {
  const reason = host.unresolved.get(value);
  if (!reason) return undefined;
  return reason === 'failed' || host.unresolvedStrategy === 'flag'
    ? reason
    : undefined;
}

/** Executes treeIndent for WarMultiSelect. */
export function treeIndent(host: MultiSelectHost, option: OptionItem<unknown>): number {
  if (host.treeData.length === 0) return 0;
  if (host.treeIndentCache?.data !== host.treeData) {
    host.treeIndentCache = {
      data: host.treeData,
      map: new Map(host.treeRows().map((r) => [r.id, r.indent])),
    };
  }
  return (
    host.treeIndentCache.map.get(host.optionModel.committedOf(option)) ?? 0
  );
}

/** Executes renderLabel for WarMultiSelect. */
export function renderLabel(host: MultiSelectHost, option: OptionItem<unknown>) {
  if (host.renderMode === 'html' && host.sanitizer)
    return unsafeHTML(host.sanitize(option.label));
  const ranges = host.highlight ? host.matchRanges.get(option.id) : undefined;
  if (!ranges || ranges.length === 0) return option.label;
  const parts: unknown[] = [];
  let at = 0;
  for (const [start, end] of [...ranges].sort((a, b) => a[0] - b[0])) {
    if (start < at || end <= start) continue;
    parts.push(option.label.slice(at, start));
    parts.push(
      html`<mark part="match">${option.label.slice(start, end)}</mark>`,
    );
    at = end;
  }
  parts.push(option.label.slice(at));
  return parts;
}

/** True when `max-behavior="block"` and no more options can be chosen. */
function isBlockedByLimit(host: MultiSelectHost): boolean {
  return (
    host.maxBehavior === 'block' &&
    host.maxSelected !== undefined &&
    host.model.values.length >= host.maxSelected
  );
}

/** Executes renderOption for WarMultiSelect. */
export function renderOption(host: MultiSelectHost, option: OptionItem<unknown>, position?: { index: number; total: number; height: number },) {
  const active = host.tracker.active;
  const isActive = active?.id === option.id;
  const selected = host.model.has(host.optionModel.committedOf(option));
  const meta = host.optionMeta?.(option.item);
  const reason = option.disabled
    ? host.disabledReason?.(option.item)
    : undefined;
  const disabled = option.disabled || (!selected && isBlockedByLimit(host));
  return html`<div
      style=${ifDefined(getOptionStyle(host, option, position))}
      aria-setsize=${ifDefined(position ? String(position.total) : undefined)}
      aria-posinset=${ifDefined(position ? String(position.index + 1) : undefined)}
      part=${isActive ? 'option option-active' : 'option'}
      tabindex=${ifDefined(host.focusStrategy === 'roving' ? (isActive ? '0' : '-1') : undefined)}
      @keydown=${(e: KeyboardEvent) => host.focusStrategy === 'roving' && host.handleKeydownEvent(e)}
      class=${ifDefined(host.optionClass?.(option.item))}
      data-selected=${ifDefined(selected ? '' : undefined)}
      role="option"
      id="${host.uid}-opt-${option.id}"
      aria-selected=${String(selected)}
      aria-disabled=${ifDefined(disabled ? 'true' : undefined)}
      title=${ifDefined(reason)}
      @mousedown=${(e: Event) => e.preventDefault()}
      @pointerdown=${(e: PointerEvent) => onOptionPointerDown(host, e, option)}
      @pointermove=${(e: PointerEvent) => handleOptionPointerMove(host, e, option)}
      @click=${(e: MouseEvent) => handleOptionClick(host, e, option)}
    >
      ${renderOptionBody(host, option, selected, isActive, meta, reason)}
    </div>
    ${renderDivider(host, option)}`;
}

/** Inline style of an option row: virtual row height and tree indentation. */
function getOptionStyle(
  host: MultiSelectHost,
  option: OptionItem<unknown>,
  position?: { index: number; total: number; height: number },
): string | undefined {
  return (
    [
      position
        ? `block-size:${position.height}px;box-sizing:border-box;overflow:hidden`
        : '',
      treeIndent(host, option)
        ? `padding-inline-start:${treeIndent(host, option)}px`
        : '',
    ]
      .filter(Boolean)
      .join(';') || undefined
  );
}

/** Renders the indicator, leading content, label, description and notes of an option row. */
function renderOptionBody(
  host: MultiSelectHost,
  option: OptionItem<unknown>,
  selected: boolean,
  isActive: boolean,
  meta: unknown,
  reason: string | undefined,
) {
  return html`
      ${
        host.indicator === 'none'
          ? nothing
          : html`<span
              part="indicator indicator-${host.indicator}"
              aria-hidden="true"
              >${host.indicator === 'check' ? (selected ? '✓' : '') : ''}</span
            >`
      }
      ${renderLeading(host, option)}
      ${
        host.optionTemplate
          ? host.optionTemplate({
              option: option.item,
              label: option.label,
              selected,
              active: isActive,
              disabled: option.disabled,
              index: host.results.indexOf(option),
              query: host.query,
            })
          : html`<span part="option-label">${renderLabel(host, option)}</span>`
      }
      ${option.description ? html`<span part="description">${option.description}</span>` : nothing}
      ${meta ? html`<span part="option-meta">${meta}</span>` : nothing}
      ${reason ? html`<span part="disabled-reason">${reason}</span>` : nothing}
  `;
}

/** Executes renderLeading for WarMultiSelect. */
export function renderLeading(host: MultiSelectHost, option: OptionItem<unknown>) {
  const icon = host.optionIcon?.(option.item);
  const avatar = host.optionAvatar;
  const parts = [];
  if (icon)
    parts.push(
      html`<span part="option-icon" aria-hidden="true">${icon}</span>`,
    );
  if (avatar) {
    const url = avatar(option.item);
    parts.push(
      url && !host.failedAvatars.has(url)
        ? html`<img
            part="avatar"
            alt=""
            src=${url}
            @error=${() => {
              host.failedAvatars = new Set([...host.failedAvatars, url]);
            }}
          />`
        : html`<span part="avatar avatar-initials" aria-hidden="true"
            >${multiSelectInitials(option.label)}</span
          >`,
    );
  }
  return parts;
}

/** Executes renderDivider for WarMultiSelect. */
export function renderDivider(host: MultiSelectHost, option: OptionItem<unknown>) {
  if (!host.dividerAfter) return nothing;
  const d = host.dividerAfter(option.item, host.results.indexOf(option));
  if (!d) return nothing;
  return html`<div part="divider" role="separator">
    ${typeof d === 'string' ? html`<span part="divider-label">${d}</span>` : nothing}
  </div>`;
}
