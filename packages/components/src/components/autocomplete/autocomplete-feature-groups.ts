import { GroupModel } from '@warlockcode/warui-core/listbox/group-model';
import { registerAutoCompleteFeature } from './autocomplete-features.js';
import { applyGroupRows } from './autocomplete-group-rows.js';
import { getGroupConfig, getGroupStorage } from './autocomplete-group-config.js';

registerAutoCompleteFeature('groups', { GroupModel, getGroupConfig, getGroupStorage, applyGroupRows });
