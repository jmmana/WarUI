import { HistoryStore } from '@warlockcode/warui-core/listbox/history-store';
import {
  SectionComposer,
  recentsProvider,
} from '@warlockcode/warui-core/listbox/suggestion-sections';
const implementation = { HistoryStore, SectionComposer, recentsProvider };
import { registerAutoCompleteFeature } from './autocomplete-features.js';

registerAutoCompleteFeature('history', implementation);
