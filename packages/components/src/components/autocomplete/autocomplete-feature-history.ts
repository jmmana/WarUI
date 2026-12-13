import {
  HistoryStore,
  SectionComposer,
  recentsProvider,
} from '@warlockcode/warui-core';
const implementation = { HistoryStore, SectionComposer, recentsProvider };
import { registerAutoCompleteFeature } from './autocomplete-features.js';

registerAutoCompleteFeature('history', implementation);
