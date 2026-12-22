import { html, nothing, type TemplateResult } from 'lit';
import type * as Reorder from './features/reorder.js';
import { formatNumber } from '@warlockcode/warui-core/i18n/formatters';
import type * as Truncate from './features/truncate.js';
import {
  formatOptionValue,
  resolveSafeImageSource,
} from './checkbox-group-options.js';
import type { CheckboxGroupHost } from './checkbox-group-host.js';
import type { WarCheckboxGroupOption } from './checkbox-group-types.js';
import type { WarCheckboxGroup } from './war-checkbox-group.js';

/** Values one option view needs besides the option itself. */
export interface OptionViewState {
  option: WarCheckboxGroupOption;
  index: number;
  id: string;
  descriptionId: string;
  tooltip: unknown;
  checked: boolean;
  disabled: boolean;
  linkedMatch: boolean;
  optionIndex: number;
  optionCount: number;
  label: string;
  image: string | undefined;
  custom: unknown;
  customTemplate: unknown;
}

/** Loads the reorder feature when its handlers run. */
export type ReorderLoader = () => typeof Reorder | undefined;

/** Whether an option's dependencies are met by the linked group. */
export function isLinkedMatch(
  host: CheckboxGroupHost,
  option: WarCheckboxGroupOption,
): boolean {
  const linkedGroup =
    host.linkedTo && typeof document !== 'undefined'
      ? (document.getElementById(host.linkedTo) as WarCheckboxGroup | null)
      : null;
  const linkedValue = linkedGroup?.selectedValues ?? [];
  return (
    !host.linkedTo ||
    option.dependsOn === undefined ||
    (Array.isArray(option.dependsOn)
      ? option.dependsOn
      : [option.dependsOn]
    ).some((value) =>
      linkedValue.some((selected: unknown) => Object.is(value, selected)),
    )
  );
}

/** Computes the values an option view needs from the host and the option. */
export function buildOptionViewState(
  host: CheckboxGroupHost,
  groupId: string,
  option: WarCheckboxGroupOption,
  index: number,
): OptionViewState {
  const checked = host.selectedSet.has(option.value);
  const linkedMatch = isLinkedMatch(host, option);
  const id = `${groupId || 'checkbox-group'}-option-${index}`;
  const custom = host.customContent(option);
  return {
    option,
    index,
    id,
    descriptionId: `${id}-description`,
    tooltip: typeof option.tooltip === 'string' ? option.tooltip : host.tooltip,
    checked,
    disabled:
      host.isDisabled(option) ||
      !linkedMatch ||
      (host.selectedSet.size >= host.effectiveMaximum && !checked) ||
      (host.selectedSet.size <= host.effectiveMinimum && checked),
    linkedMatch,
    optionIndex: host.reorderable
      ? host.optionItems.findIndex((item) =>
          Object.is((item as WarCheckboxGroupOption)?.value, option.value),
        )
      : index,
    optionCount: host.renderedTotal,
    label: option.label || formatOptionValue(option.value),
    image: resolveSafeImageSource(option.image),
    custom,
    customTemplate:
      custom && typeof custom === 'object' && 'strings' in custom
        ? (custom)
        : nothing,
  };
}

/** Renders the checkbox input of one option. */
export function renderOptionInput(
  host: CheckboxGroupHost,
  group: WarCheckboxGroup,
  getReorder: ReorderLoader,
  state: OptionViewState,
): TemplateResult {
  const { option, index, id, descriptionId, tooltip, checked, disabled } =
    state;
  const { optionIndex, optionCount } = state;
  return html`
    <input
      type="checkbox"
      .checked=${checked}
      .disabled=${disabled}
      .value=${formatOptionValue(option.value)}
      aria-describedby=${[option.description ? descriptionId : '', tooltip ? `${id}-tooltip` : ''].filter(Boolean).join(' ') || nothing}
      aria-posinset=${index + 1}
      aria-setsize=${optionCount}
      tabindex=${host.roving ? (index === 0 ? '0' : '-1') : nothing}
      @focus=${(event: FocusEvent) => {
        host.rangeAnchor ??= option.value;
        host.handleInteraction(event);
      }}
      @focusout=${host.handleTouched}
      @keydown=${(event: KeyboardEvent) => {
        if (
          !host.reorderable ||
          !getReorder()?.altKey(group, event, optionIndex)
        )
          host.handleRangeKeydown(event, option, index);
      }}
      @blur=${host.handleTouched}
      @click=${(event: MouseEvent) => {
        host.shiftClick = event.shiftKey;
        if (!event.shiftKey) host.rangeAnchor = option.value;
      }}
      @change=${(event: Event) => {
        host.toggle(
          option.value,
          (event.currentTarget as HTMLInputElement).checked,
          host.shiftClick,
        );
        host.shiftClick = false;
      }}
    />
  `;
}

/** Renders the visual content of one option. */
export function renderOptionContent(
  host: CheckboxGroupHost,
  group: WarCheckboxGroup,
  state: OptionViewState,
): TemplateResult {
  const { option, id, descriptionId, tooltip, label, image } = state;
  const { linkedMatch, custom, customTemplate } = state;
  return html`
    <span part="content">
      ${image ? html`<img part="visual" src=${image} alt="" loading="lazy" />` : nothing}
      ${option.icon ? html`<span part="visual" aria-hidden="true">${option.icon}</span>` : nothing}
      <span part="label" title=${host.truncate ? label : nothing}
        ><bdi>${host.feature<typeof Truncate>('truncate')?.formatTruncatedLabel(label, host.truncate) ?? label}</bdi
        >${host.counts && typeof option.count === 'number' ? html` <span part="count" aria-label=${host.text('checkboxGroupResults', { count: option.count })}>${formatNumber(option.count, host.formatLocale, host.numberOptions)}</span>` : nothing}${!linkedMatch ? html`<span part="linked-status" role="status">${host.text('checkboxGroupLinked')}</span>` : nothing}</span
      >
      ${group.formatOptionValues(option).map((value) => html`<bdi part="formatted">${value}</bdi>`)}
      ${tooltip ? html`<span id=${`${id}-tooltip`} part="tooltip" role="tooltip"><slot name=${`tooltip-${formatOptionValue(option.value)}`}>${tooltip}</slot></span>` : nothing}
      ${option.description ? html`<span id=${descriptionId} part="description"><bdi>${option.description}</bdi></span>` : nothing}
      ${option.tags?.length ? html`<span part="tags">${option.tags.map((tag) => html`<span part="tag">${tag}</span>`)}</span>` : nothing}
      ${option.metadata ? html`<span part="metadata">${Object.entries(option.metadata).map(([key, value]) => html`<span data-metadata-key=${key}>${key}: ${String(value)}</span>`)}</span>` : nothing}
      <slot name=${`option-${formatOptionValue(option.value)}`}></slot>
      ${typeof custom === 'string' ? html`<span part="custom">${custom}</span>` : customTemplate}
    </span>
  `;
}
