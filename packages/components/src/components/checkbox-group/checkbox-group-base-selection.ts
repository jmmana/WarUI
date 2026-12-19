import type { WarCheckboxGroup } from './war-checkbox-group.js';
import type { WarCheckboxGroupOption } from './checkbox-group-types.js';
import { getCheckboxGroupHost } from './checkbox-group-host.js';
import { CheckboxGroupBaseFormat } from './checkbox-group-base-format.js';

/** Selected values, limits and disabled state of the checkbox group. */
export abstract class CheckboxGroupBaseSelection extends CheckboxGroupBaseFormat {
  get selectedValues(): readonly unknown[] {
    const host = getCheckboxGroupHost(this);
    const selected: readonly unknown[] = Array.isArray(host.value)
      ? (host.value as readonly unknown[])
      : host.internalValue;
    if (!selected.length || !this.optionItems.length) return selected;
    const order = new Map<unknown, number>();
    this.flatten(host.mappedOptions()).forEach((item, index) =>
      order.set(item.value, index),
    );
    return [...selected].sort(
      (left, right) => (order.get(left) ?? -1) - (order.get(right) ?? -1),
    );
  }


  get selectedCount(): number {
    return this.selectedValues.length;
  }


  get hiddenSelectedCount(): number {
    const host = getCheckboxGroupHost(this);
    const visible = this.flatten(host.visibleOptions(host.mappedOptions()));
    return this.selectedValues.filter(
      (value) => !visible.some((item) => Object.is(item.value, value)),
    ).length;
  }


  get selectionState(): 'none' | 'partial' | 'all' {
    const host = getCheckboxGroupHost(this);
    const selectable = this.flatten(
      host.visibleOptions(host.mappedOptions()),
    ).filter((option) => !this.isDisabled(option));
    if (
      !selectable.length ||
      !this.selectedValues.some((value) =>
        selectable.some((item) => Object.is(item.value, value)),
      )
    )
      return 'none';
    return selectable.every((option) =>
      this.selectedValues.some((value) => Object.is(value, option.value)),
    )
      ? 'all'
      : 'partial';
  }


  get valid(): boolean {
    return (
      this.selectedCount >= this.effectiveMinimum &&
      this.selectedCount <= this.effectiveMaximum
    );
  }


  private get effectiveMinimum(): number {
    const host = getCheckboxGroupHost(this);
    return Math.max(
      host.required ? 1 : 0,
      Number.isFinite(host.min) && host.min >= 0 ? host.min : 0,
    );
  }


  private get optionItems(): readonly unknown[] {
    const host = getCheckboxGroupHost(this);
    const options: readonly unknown[] = host.options;
    return Array.isArray(options) ? (options as readonly unknown[]) : [];
  }


  private get effectiveMaximum(): number {
    const host = getCheckboxGroupHost(this);
    return Number.isFinite(host.max) && host.max >= 0
      ? host.max
      : Number.POSITIVE_INFINITY;
  }


  private get effectiveColumns(): number {
    const host = getCheckboxGroupHost(this);
    return Number.isFinite(host.columns) && host.columns > 0
      ? Math.min(12, Math.floor(host.columns))
      : 0;
  }

  private get effectiveMaxVisible(): number {
    const host = getCheckboxGroupHost(this);
    return Number.isFinite(host.maxVisible) && host.maxVisible > 0
      ? Math.floor(host.maxVisible)
      : 0;
  }

  private get effectiveMaxHeight(): number {
    const host = getCheckboxGroupHost(this);
    return Number.isFinite(host.maxHeight) && host.maxHeight > 0
      ? Math.floor(host.maxHeight)
      : 0;
  }


  private flatten(
    options: readonly WarCheckboxGroupOption[],
  ): WarCheckboxGroupOption[] {
    const flat: WarCheckboxGroupOption[] = [];
    const visit = (items: readonly WarCheckboxGroupOption[]): void => {
      for (const item of items) {
        flat.push(item);
        if (item.children) visit(item.children);
      }
    };
    visit(options);
    return flat;
  }


  private isDisabled(option: WarCheckboxGroupOption): boolean {
    const host = getCheckboxGroupHost(this);
    if (host.disabled || option.disabled) return true;
    const dependencies =
      option.dependsOn === undefined
        ? []
        : Array.isArray(option.dependsOn)
          ? option.dependsOn
          : [option.dependsOn];
    if (!dependencies.length) return false;
    const linked =
      host.linkedTo && typeof document !== 'undefined'
        ? (document.getElementById(host.linkedTo) as WarCheckboxGroup | null)
            ?.selectedValues
        : undefined;
    const selectedValues = linked ?? this.selectedValues;
    return dependencies.some(
      (value) => !selectedValues.some((selected) => Object.is(selected, value)),
    );
  }
}
