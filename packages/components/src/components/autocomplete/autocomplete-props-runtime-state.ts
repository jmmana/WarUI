import { ActiveTracker } from '@warlockcode/warui-core/listbox/active-tracker';
import type { AsyncSource } from '@warlockcode/warui-core/listbox/async-source';
import type { GroupModel,GroupRow } from '@warlockcode/warui-core/listbox/group-model';
import { ValueModel } from '@warlockcode/warui-core/listbox/value-model';
import { AutocompletePropsFilterVirtualLoading } from './autocomplete-props-filter-virtual-loading.js';

export class AutocompletePropsRuntimeState extends AutocompletePropsFilterVirtualLoading {
  protected readonly tracker = new ActiveTracker<unknown>({
    same: (a, b) =>
      this.trackBy
        ? this.trackBy(a.item) === this.trackBy(b.item)
        : this.optionModel.sameOption(a, b),
  });

  protected typed = false;

  protected announcement = '';

  private lastRange = '';

  protected readonly matchRanges = new Map<string, [number, number][]>();

  private groupModel: GroupModel<unknown> | undefined;

  protected groupRows: readonly GroupRow<unknown>[] | undefined;

  protected source: AsyncSource<unknown> | undefined;

  private unsubscribeSource: (() => void) | undefined;

  private sourceItems: readonly unknown[] | undefined;

  protected syncingValue = false;

  protected readonly model: ValueModel<unknown>;

  private scopeCountMap: Record<string, number> = {};

  private styledParts = new Set<HTMLElement>();

  private viewportOff: (() => void) | undefined;

  constructor() {
    super();
    this.model = new ValueModel<unknown>({
        ...this.modelProps(),
        onValueChange: (value, detail) => this.handleValueChange(value, detail),
        onInputValueChange: (text, { reason }) => {
          this.emit('input', { text, reason });
        },
      });
  }
}
