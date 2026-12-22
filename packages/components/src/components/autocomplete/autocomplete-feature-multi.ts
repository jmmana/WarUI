import { MultiValueModel } from '@warlockcode/warui-core/listbox/multi-value-model';
import { registerAutoCompleteFeature } from './autocomplete-features.js';
import { applyMultiChoose, renderSelectAll } from './autocomplete-multi-choose.js';

registerAutoCompleteFeature('multi', { MultiValueModel, renderSelectAll, applyMultiChoose });
