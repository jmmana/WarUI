/**
 * WarDataView with its optional template features loaded synchronously: for
 * server rendering, preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarDataView } from './war-data-view.js';
import * as sort from './features/sort.js';
import * as search from './features/search.js';
import * as layoutSwitcher from './features/layout-switcher.js';
import * as presets from './features/presets.js';
import * as a11y from './features/a11y.js';
import * as query from './features/query.js';
import * as paging from './features/paging.js';
import * as htmlFeature from './features/html.js';
import * as look from './features/look.js';
import * as selection from './features/selection.js';
import * as editing from './features/editing.js';
import * as state from './features/state.js';
import * as localGroups from './features/local-groups.js';
import * as media from './features/media.js';
import * as facets from './features/facets.js';
import * as remote from './features/remote.js';
import * as masonry from './features/masonry.js';
import * as stickyWarn from './features/sticky-warn.js';
import * as lasso from './features/lasso.js';
import * as breakpoints from './features/breakpoints.js';
import * as persistedLayout from './features/persisted-layout.js';
import * as hooks from './features/hooks.js';
import * as transition from './features/transition.js';

provideFeatures(WarDataView, {
  sort,
  search,
  layoutSwitcher,
  presets,
  a11y,
  query,
  paging,
  html: htmlFeature,
  look,
  selection,
  editing,
  state,
  localGroups,
  media,
  facets,
  remote,
  masonry,
  stickyWarn,
  breakpoints,
  persistedLayout,
  hooks,
  transition,
  lasso,
});

export * from './war-data-view.js';
