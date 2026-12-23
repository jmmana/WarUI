import type { WarCheckboxGroup } from './war-checkbox-group.js';
import type * as Persistence from './features/persistence.js';
import type * as Announce from './features/announce.js';
import type { WarCheckboxGroupOption, WarCheckboxGroupSelectionDetail } from './checkbox-group-types.js';
import { DEFAULT_FIELDS, normalizeOptionRow, getUniqueOptions } from './checkbox-group-options.js';
import { getCheckboxGroupHost } from './checkbox-group-host.js';
import { CheckboxGroupBaseActions } from './checkbox-group-base-actions.js';

/** Option mapping, visibility and value application of the checkbox group. */
export abstract class CheckboxGroupBaseOptions extends CheckboxGroupBaseActions {
  private mappedOptions(): WarCheckboxGroupOption[] {
    const host = getCheckboxGroupHost(this);
    const source = host.optionItems;
    const adapter = host.adapter;
    const fieldsMap =
      host.fields && typeof host.fields === 'object' ? host.fields : {};
    if (
      host.normalizeCache?.options === source &&
      host.normalizeCache.fields === fieldsMap &&
      host.normalizeCache.adapter === adapter
    )
      return host.normalizeCache.normalized;
    const fields = { ...DEFAULT_FIELDS, ...fieldsMap };
    const rows = adapter ? host.adapt(adapter, source) : source;
    const normalized = rows.map((raw) => normalizeOptionRow(raw, fields));
    host.normalizeCache = {
      options: source,
      adapter,
      fields: fieldsMap,
      normalized,
    };
    return normalized;
  }


  private visibleOptions(
    options: readonly WarCheckboxGroupOption[],
  ): WarCheckboxGroupOption[] {
    const host = getCheckboxGroupHost(this);
    const query = (typeof host.query === 'string' ? host.query : '')
      .trim()
      .toLocaleLowerCase(host.localize.locale);
    return host.sortOptions(getUniqueOptions(options)).flatMap((option) => {
      if (option.hidden) return [];
      const children = option.children
        ? this.visibleOptions(option.children)
        : undefined;
      if (children && children.length) return [{ ...option, children }];
      if (
        query &&
        !`${option.label ?? ''} ${option.description ?? ''} ${(option.tags ?? []).join(' ')}`
          .toLocaleLowerCase(host.localize.locale)
          .includes(query)
      )
        return [];
      return [{ ...option, children }];
    });
  }


  private applyValue(
    next: readonly unknown[],
    source: WarCheckboxGroupSelectionDetail['source'],
    allowInvalid = false,
  ): void {
    const host = getCheckboxGroupHost(this);
    const previousValue = this.selectedValues;
    const detail = buildSelectionDetail(next, previousValue, source);
    if (!host.emit('checkbox-group-input', detail, { cancelable: true }))
      return;
    const minimum = host.effectiveMinimum;
    if (
      !allowInvalid &&
      (next.length < minimum || next.length > host.effectiveMaximum)
    ) {
      host.limitError = describeLimitError(host, next.length);
      host.emit('checkbox-group-limit', {
        selectedCount: next.length,
        min: minimum,
        max: host.effectiveMaximum,
      });
      this.requestUpdate();
      return;
    }
    host.limitError = undefined;
    if (!host.controlled && host.value === undefined) {
      host.internalValue = [...next];
      host.selectionTouched = true;
      this.feature<typeof Persistence>('persistence')?.save(this as unknown as WarCheckboxGroup);
    }
    if (!host.controlled && host.value === undefined)
      host.emit('checkbox-group-change', detail);
    if (host.announce)
      this.feature<typeof Announce>('announce')?.queue(
        this as unknown as WarCheckboxGroup,
        host.describeChanges(previousValue, next),
      );
    if (host.validateOn === 'change') void this.validate();
    host.emit('checkbox-group-interaction', {
      type: 'selection',
      source,
      selectedCount: next.length,
    });
    this.requestUpdate();
  }
}

/** Builds the selection detail with the added and removed values. */
function buildSelectionDetail(
  next: readonly unknown[],
  previousValue: readonly unknown[],
  source: WarCheckboxGroupSelectionDetail['source'],
): WarCheckboxGroupSelectionDetail {
  return {
    value: next,
    previousValue,
    added: next.filter(
      (value) => !previousValue.some((item) => Object.is(item, value)),
    ),
    removed: previousValue.filter(
      (value) => !next.some((item) => Object.is(item, value)),
    ),
    source,
  };
}

/** Builds the message for a selection outside the minimum or maximum. */
function describeLimitError(
  host: ReturnType<typeof getCheckboxGroupHost>,
  count: number,
): string {
  const minimum = host.effectiveMinimum;
  if (count >= minimum)
    return host.text('checkboxGroupMaximum', { count: host.effectiveMaximum });
  return minimum === 1 && host.required
    ? host.text('checkboxGroupRequired')
    : host.text('checkboxGroupMinimum', { count: minimum });
}
