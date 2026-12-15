import { AsyncSource } from '@warlockcode/warui-core/listbox/async-source';
import { adapterDataSource } from '@warlockcode/warui-core/listbox/adapter';
import { withHooks } from '@warlockcode/warui-core/listbox/interceptors';
import { registerAutoCompleteFeature } from './autocomplete-features.js';

registerAutoCompleteFeature('async', {
  AsyncSource,
  adapterDataSource,
  withHooks,
});
