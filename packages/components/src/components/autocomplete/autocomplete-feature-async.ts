import {
  AsyncSource,
  adapterDataSource,
  withHooks,
} from '@warlockcode/warui-core';
import { registerAutoCompleteFeature } from './autocomplete-features.js';

registerAutoCompleteFeature('async', {
  AsyncSource,
  adapterDataSource,
  withHooks,
});
