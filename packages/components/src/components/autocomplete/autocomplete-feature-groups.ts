import { GroupModel } from '@warlockcode/warui-core';
const implementation = { GroupModel };
import { registerAutoCompleteFeature } from './autocomplete-features.js';

registerAutoCompleteFeature('groups', implementation);
