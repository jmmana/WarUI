import { MultiValueModel } from '@warlockcode/warui-core/listbox/multi-value-model';
const implementation = { MultiValueModel };
import { registerAutoCompleteFeature } from './autocomplete-features.js';

registerAutoCompleteFeature('multi', implementation);
