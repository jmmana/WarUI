import { GroupModel } from '@warlockcode/warui-core/listbox/group-model';
const implementation = { GroupModel };
import { registerAutoCompleteFeature } from './autocomplete-features.js';

registerAutoCompleteFeature('groups', implementation);
