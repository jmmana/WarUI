import { MultiValueModel } from '@warlockcode/warui-core/listbox/multi-value-model';
import { registerAutoCompleteFeature } from './autocomplete-features.js';
import { applyMultiChoose, renderSelectAll } from './autocomplete-multi-choose.js';
import * as model from './autocomplete-multi-model.js';

registerAutoCompleteFeature('multi', { MultiValueModel, renderSelectAll, applyMultiChoose, ...model });
