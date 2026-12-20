import type { MultiValueModel } from '@warlockcode/warui-core/listbox/multi-value-model';
import type { AutoCompleteValidationError } from './autocomplete-validation.js';

/** Private getters of WarAutocomplete. */
export interface AutocompleteHostGetters {
  readonly uid: string;
  readonly describedBy: string | undefined;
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
  readonly visibleErrors: readonly AutoCompleteValidationError[];
  readonly freeText: boolean;
  readonly coarsePointer: boolean;
  readonly effectiveAutofill: "none" | "inline" | "ghost";
  readonly isRtl: boolean;
  readonly portalActive: boolean;
  readonly virtualActive: boolean;
  readonly groupVirtual: boolean;
  readonly effectiveLoadMode: "button" | "scroll";
}
