import { MultiValueModel } from '@warlockcode/warui-core';
const implementation = { MultiValueModel };
import { registerAutoCompleteFeature } from './autocomplete-features.js';

registerAutoCompleteFeature('multi', implementation);
