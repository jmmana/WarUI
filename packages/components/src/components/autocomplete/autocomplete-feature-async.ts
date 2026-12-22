import { AsyncSource } from '@warlockcode/warui-core/listbox/async-source';
import { adapterDataSource } from '@warlockcode/warui-core/listbox/adapter';
import { withHooks } from '@warlockcode/warui-core/listbox/interceptors';
import { computeMapGroups, getAsyncOptions } from './autocomplete-async-options.js';
import { renderSourceState } from './autocomplete-render-source.js';
import { registerAutoCompleteFeature } from './autocomplete-features.js';

registerAutoCompleteFeature('async', {
  AsyncSource,
  adapterDataSource,
  withHooks,
  computeMapGroups,
  getAsyncOptions,
  renderSourceState,
});
