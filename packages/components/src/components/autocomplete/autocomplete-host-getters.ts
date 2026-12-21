import type { MultiValueModel } from '@warlockcode/warui-core/listbox/multi-value-model';

/** Private getters of WarAutocomplete. */
export interface AutocompleteHostGetters {
  readonly uid: string;
  readonly input: HTMLInputElement | null;
  readonly popupRole: string;
  readonly clearLabel: string;
  readonly listMounted: boolean;
  readonly showClear: boolean;
  readonly listMultiselectable: boolean;
  readonly inputReadOnly: boolean;
  readonly shownError: string;
  readonly inputInvalid: boolean;
  readonly inputDescription: string;
  readonly ariaAutocomplete: string;
  readonly multiModel: MultiValueModel<unknown>;
  readonly freeText: boolean;
  readonly coarsePointer: boolean;
  readonly isRtl: boolean;
  readonly virtualActive: boolean;
  readonly groupVirtual: boolean;
  readonly effectiveLoadMode: "button" | "scroll";
}
