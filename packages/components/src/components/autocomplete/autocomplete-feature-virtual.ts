import { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
const implementation = { VirtualAxis };
import { registerAutoCompleteFeature } from './autocomplete-features.js';

registerAutoCompleteFeature('virtual', implementation);
