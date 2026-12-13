import { VirtualAxis } from '@warlockcode/warui-core';
const implementation = { VirtualAxis };
import { registerAutoCompleteFeature } from './autocomplete-features.js';

registerAutoCompleteFeature('virtual', implementation);
