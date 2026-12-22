import type { WarCheckboxGroup } from './war-checkbox-group.js';
import type * as Navigation from './features/navigation.js';
import { formatOptionValue } from './checkbox-group-options.js';
import type { WarCheckboxGroupOption } from './checkbox-group-types.js';
import { getCheckboxGroupHost } from './checkbox-group-host.js';
import { CheckboxGroupBaseOptions } from './checkbox-group-base-options.js';

/** Key map, descriptions, toggling and range selection of the checkbox group. */
export abstract class CheckboxGroupBaseToggle extends CheckboxGroupBaseOptions {
  get keymap(): Readonly<Record<string, string>> {
    return Object.freeze({
      Space: 'Toggle focused option',
      ArrowDown: 'Move to the next option when roving is enabled',
      ArrowUp: 'Move to the previous option when roving is enabled',
      Home: 'Move to the first option',
      End: 'Move to the last option',
      'Alt+ArrowUp': 'Move option earlier when reordering is enabled',
      'Alt+ArrowDown': 'Move option later when reordering is enabled',
    });
  }


  describe(): string {
    const host = getCheckboxGroupHost(this);
    const options = host.flatten(host.mappedOptions());
    if (!options.length) return host.text('checkboxGroupEmpty');
    return options
      .map(
        (option) =>
          `${option.label || formatOptionValue(option.value)}${this.selectedValues.some((value) => Object.is(value, option.value)) ? `, ${host.text('checkboxGroupSelectedMark')}` : ''}`,
      )
      .join('. ');
  }


  describeChanges(
    previous: readonly unknown[] = [],
    current: readonly unknown[] = this.selectedValues,
  ): string {
    const host = getCheckboxGroupHost(this);
    const added = current.filter(
      (value) => !previous.some((item) => Object.is(item, value)),
    ).length;
    const removed = previous.filter(
      (value) => !current.some((item) => Object.is(item, value)),
    ).length;
    return host.text('checkboxGroupChangeSummary', {
      added,
      removed,
      count: current.length,
    });
  }


  private toggle(value: unknown, checked: boolean, range = false): void {
    const host = getCheckboxGroupHost(this);
    const options = host.flatten(host.visibleOptions(host.mappedOptions()));
    const targetIndex = options.findIndex((option) =>
      Object.is(option.value, value),
    );
    const anchorIndex = options.findIndex((option) =>
      Object.is(option.value, host.rangeAnchor),
    );
    if (range && host.rangeSelect && targetIndex >= 0 && anchorIndex >= 0) {
      const start = Math.min(anchorIndex, targetIndex);
      const end = Math.max(anchorIndex, targetIndex);
      const inRange = options
        .slice(start, end + 1)
        .filter((option) => !host.isDisabled(option));
      const next = this.selectedValues.filter(
        (item) => !inRange.some((option) => Object.is(option.value, item)),
      );
      if (checked) next.push(...inRange.map((option) => option.value));
      host.applyValue(next, 'range');
      return;
    }
    const option = options[targetIndex];
    const previous = [...this.selectedValues];
    const exclusive = Boolean(option?.exclusive);
    const next = checked
      ? exclusive
        ? [value]
        : [
            ...previous.filter(
              (item) =>
                !options.some(
                  (candidate) =>
                    candidate.exclusive && Object.is(candidate.value, item),
                ),
            ),
            ...(previous.some((item) => Object.is(item, value)) ? [] : [value]),
          ]
      : previous.filter((item) => !Object.is(item, value));
    host.rangeAnchor = value;
    host.applyValue(next, 'user');
  }


  private handleRangeKeydown(
    event: KeyboardEvent,
    option: WarCheckboxGroupOption,
    index: number,
  ): void {
    const inputs = [
      ...this.renderRoot.querySelectorAll<HTMLInputElement>(
        '[data-value-index] input[type="checkbox"]',
      ),
    ];
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      inputs[event.key === 'Home' ? 0 : inputs.length - 1]?.focus();
      return;
    }
    this.feature<typeof Navigation>('navigation')?.handle(
      this as unknown as WarCheckboxGroup,
      event,
      option,
      index,
      inputs,
    );
  }
}
