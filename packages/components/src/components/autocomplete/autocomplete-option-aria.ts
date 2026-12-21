import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { html,nothing } from 'lit';
import type { AutocompleteHost } from './autocomplete-host.js';
import { autoCompleteAvatar,autoCompleteSelectedMark } from './autocomplete-templates.js';
import { getVisibleErrors } from './autocomplete-values-validation.js';

/** Executes getOptionConfig for WarAutocomplete. */
export function getOptionConfig(host: AutocompleteHost): import('@warlockcode/warui-core').OptionModelConfig<unknown> {
  return {
    ...(host.textAccessor ? { textAccessor: host.textAccessor } : {}),
    ...(host.valueAccessor ? { valueAccessor: host.valueAccessor } : {}),
    ...(host.itemToString ? { itemToString: host.itemToString } : {}),
    ...(host.textField ? { textField: host.textField } : {}),
    ...(host.valueField ? { valueField: host.valueField } : {}),
    ...(host.descriptionField
      ? { descriptionField: host.descriptionField }
      : {}),
    ...(host.disabledField ? { disabledField: host.disabledField } : {}),
    ...(host.isOptionDisabled
      ? { disabledAccessor: host.isOptionDisabled }
      : {}),
    ...(host.searchFields ? { filterFields: host.searchFields } : {}),
  };
}

/** Executes isSelected for WarAutocomplete. */
export function isSelected(host: AutocompleteHost, option: OptionItem<unknown>): boolean {
  if (host.multiple)
    return host.multiModel.has(host.optionModel.committedOf(option));
  return host.optionModel.isSelected(option, host.model.value);
}

/** Computes getPopupRole for WarAutocomplete. */
export function getPopupRole(host: AutocompleteHost): string {
  return host.ariaPopup;
}

/** Executes getActiveDescendant for WarAutocomplete. */
export function getActiveDescendant(host: AutocompleteHost, active: OptionItem<unknown>): string {
  return host.optionDomId(active);
}

/** Executes renderCustomRows for WarAutocomplete. */
export function renderCustomRows(host: AutocompleteHost, results: readonly OptionItem<unknown>[], active: OptionItem<unknown> | undefined,): unknown {
  void results;
  void active;
  return undefined;
}

/** Executes getOptionItems for WarAutocomplete. */
export function getOptionItems(host: AutocompleteHost): readonly unknown[] {
  return host.options;
}

/** Reads a string or number field from an option's item. */
export function getOptionField(
  option: OptionItem<unknown>,
  name: string | undefined,
): string {
  const item = option.item;
  if (!name || item === null || typeof item !== 'object') return '';
  const raw = (item as Record<string, unknown>)[name];
  return typeof raw === 'string' || typeof raw === 'number' ? String(raw) : '';
}

/** Renders the placeholder shown while the list scrolls fast. */
export function renderScrollPlaceholder(
  host: AutocompleteHost,
  option: OptionItem<unknown>,
): unknown {
    return host.placeholderTemplate
      ? host.placeholderTemplate({
          index: host.results.indexOf(option),
          label: option.label,
        })
      : html`<span part="placeholder" aria-hidden="true"
          >${option.label}</span
        >`;
}

/** Picks the option template by key, selector or the default. */
export function resolveOptionTemplate(
  host: AutocompleteHost,
  option: OptionItem<unknown>,
) {
  const template =
    (host.optionTemplates
      ? host.optionTemplates[
          host.selectOptionTemplate
            ? host.selectOptionTemplate(option.item)
            : getOptionField(option, host.templateKeyField)
        ]
      : undefined) ?? host.optionTemplate;
  return template;
}

/** Renders an option with its custom template. */
export function renderTemplatedOption(
  host: AutocompleteHost,
  option: OptionItem<unknown>,
  template: NonNullable<ReturnType<typeof resolveOptionTemplate>>,
): unknown {
  return template({
      item: option.item,
      label: option.label,
      index: host.results.indexOf(option),
      active: host.tracker.active?.id === option.id,
      selected: host.isSelected(option),
      disabled: option.disabled ?? false,
      query: host.typed ? host.model.inputValue : '',
      highlight: host.renderLabel(option),
  });
}

/** Renders the node path of a tree option in flat filter mode. */
export function renderNodePath(
  host: AutocompleteHost,
  option: OptionItem<unknown>,
): unknown {
  const row = host.acTreeByItem.get(option.item);
  const nodePath =
    row &&
    host.showNodePath &&
    host.treeFilterMode === 'flat' &&
    host.typed &&
    host.model.inputValue.trim() &&
    row.path.length > 0
      ? html`<span part="node-path"
          >${row.path.join(host.pathSeparator)}</span
        >`
      : nothing;
  return nodePath;
}

/** Executes renderOptionContent for WarAutocomplete. */
export function renderOptionContent(host: AutocompleteHost, option: OptionItem<unknown>): unknown {
  const icon = getOptionField(option, host.iconField);
  const meta = getOptionField(option, host.metaField);
  const reason = option.disabled ? getOptionField(option, host.disabledReasonField) : '';
  if (host.placeholderWhileScrolling && host.isScrolling)
    return renderScrollPlaceholder(host, option);
  const template = resolveOptionTemplate(host, option);
  if (template) return renderTemplatedOption(host, option, template);
  const avatar = host.avatarField
    ? autoCompleteAvatar(
        option.label,
        getOptionField(option, host.avatarField) || undefined,
        host.avatarShape,
      )
    : nothing;
  const mark =
    host.selectedIndicator && host.isSelected(option)
      ? autoCompleteSelectedMark()
      : nothing;
  const nodePath = renderNodePath(host, option);
  return html`${host.renderAcTreePrefix(option)}${avatar}${mark}${icon ? html`<span part="icon" aria-hidden="true">${icon}</span>` : nothing}${meta ? html`<span part="meta">${meta}</span>` : nothing}${host.renderLabel(option)}${nodePath}
  ${option.description ? html`<span part="description">${option.description}</span>` : nothing}${reason ? html`<span part="reason">${reason}</span>` : nothing}`;
}

/** Executes renderPrefix for WarAutocomplete. */
export function renderPrefix(): unknown {
  return nothing;
}

/** Executes renderAfter for WarAutocomplete. */
export function renderAfter(host: AutocompleteHost): unknown {
  return host.debugOverlay
    ? html`<div part="debug-overlay" aria-hidden="true">
        rows ${host.shadowRoot?.querySelectorAll('[role=option]').length ?? 0}
        / ${host.results.length} (matches ${host.totalMatches}) · filter
        ${host.lastFilterMs.toFixed(1)} ms
      </div>`
    : nothing;
}

/** Computes getClearLabel for WarAutocomplete. */
export function getClearLabel(host: AutocompleteHost): string {
  return host.clearButtonLabel;
}

/** Executes renderClearIcon for WarAutocomplete. */
export function renderClearIcon(): unknown {
  return '×';
}

/** Computes isListMounted for WarAutocomplete. */
export function isListMounted(host: AutocompleteHost): boolean {
  return !host.lazyMount || host.isEverOpened;
}

/** Computes canShowClear for WarAutocomplete. */
export function canShowClear(host: AutocompleteHost): boolean {
  if (host.multiple)
    return (
      host.clearable &&
      host.selection.length > 0 &&
      !host.disabled &&
      !host.readonly
    );
  return host.model.showClearButton;
}

/** Computes isListMultiselectable for WarAutocomplete. */
export function isListMultiselectable(host: AutocompleteHost): boolean {
  return host.multiple;
}

/** Computes isInputReadOnly for WarAutocomplete. */
export function isInputReadOnly(host: AutocompleteHost): boolean {
  return host.readonly || !host.editable;
}

/** Computes getShownError for WarAutocomplete. */
export function getShownError(host: AutocompleteHost): string {
  if (host.invalidState && host.errorMessage) return host.errorMessage;
  return getVisibleErrors(host)[0]?.message ?? '';
}

/** Computes isInputInvalid for WarAutocomplete. */
export function isInputInvalid(host: AutocompleteHost): boolean {
  return host.invalidState || getVisibleErrors(host).length > 0;
}

/** Computes getInputDescription for WarAutocomplete. */
export function getInputDescription(): string {
  return '';
}
