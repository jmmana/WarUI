import type { PropertyValues } from 'lit';
import { dataViewFeatures as F } from './features.js';
import { handleDataWillUpdate } from './data-view-will-update-data.js';
import { syncWillUpdateLayout } from './data-view-will-update-layout.js';
import type { DataViewHost } from './data-view-host.js';
import type { WarDataView } from './war-data-view.js';
import { syncStrip } from './data-view-masonry-strip-index.js';
import { syncResponsiveObserver } from './data-view-responsive-templates.js';

/** Executes willUpdate for WarDataView. */
export function willUpdate(host: DataViewHost, changes: PropertyValues<WarDataView>): void {
  // A saved view goes back before anything is worked out from the default one.
  if (host.stateOptions) F.applySavedState?.(host);
  handleDataWillUpdate(host, changes);
  applyWillUpdateLayout(host, changes);
  if (
    changes.has('cardTemplate') ||
    changes.has('rowColumns') ||
    changes.has('locale') ||
    changes.has('formatting') ||
    changes.has('tableWidth') ||
    changes.has('templates') ||
    changes.has('highlight') ||
    changes.has('sanitizer') ||
    changes.has('allowUnsafeHtml') ||
    (changes.has('searchText') &&
      (Boolean(host.highlight) || host.highlightMatches)) ||
    changes.has('templateSelector') ||
    changes.has('fallbackTemplateKey') ||
    changes.has('fieldMap') ||
    changes.has('layoutTemplates') ||
    changes.has('tableReflow') ||
    changes.has('mediaField') ||
    changes.has('mediaLazy') ||
    changes.has('forceMediaRatio') ||
    changes.has('compactSlots') ||
    changes.has('denseSlots') ||
    changes.has('layout') ||
    changes.has('itemTemplate') ||
    changes.has('columns') ||
    changes.has('updateMode')
  )
    host.rowCache.clear();
  if (
    (changes.has('filter') ||
      changes.has('keyField') ||
      changes.has('keyFn')) &&
    (host.state === 'loaded' || host.state === 'empty')
  )
    host.setLoadState(host.itemCount ? 'loaded' : 'empty', 'filter');
  if (
    changes.has('autoLoad') &&
    host.autoLoad &&
    host.state === 'idle' &&
    !host.loadQueued &&
    host.source &&
    !Array.isArray(host.source)
  )
    void host.load();
}

/** Applies will update layout for willUpdate. */
function applyWillUpdateLayout(host: DataViewHost, changes: PropertyValues<WarDataView>) {
  syncWillUpdateLayout(host, changes);
  if (changes.has('responsiveMode') ||
    changes.has('minItemWidth') ||
    changes.has('maxColumns')) {
    host.lastResponsiveWidth = -1;
    syncResponsiveObserver(host);
    host.updateResponsiveColumns();
  }
  if (changes.has('stripItemWidth'))
    host.style?.setProperty(
      '--war-data-view-strip-width',
      `${Math.max(1, Number(host.stripItemWidth) || 180)}px`
    );
  if (changes.has('snap')) {
    const mode = host.snap === 'start' || host.snap === 'center' ? host.snap : 'none';
    host.style?.setProperty(
      '--war-data-view-snap',
      mode === 'none' ? 'none' : 'x mandatory'
    );
    host.style?.setProperty('--war-data-view-snap-align', mode);
  }
  if (changes.has('layout') ||
    changes.has('data') ||
    changes.has('gridColumns') ||
    changes.has('masonryOrder'))
    host.scheduleMasonry();
  if (changes.has('layoutModes') &&
    host.layoutModes.length &&
    !host.layoutModes.includes(host.layout))
    host.setLayout(host.layoutModes[0]!);
  if (changes.has('layout') || changes.has('data'))
    void host.updateComplete.then(() => syncStrip(host));
  if (changes.has('gridColumns'))
    host.style?.setProperty(
      '--war-data-view-columns',
      String(Math.max(1, Math.floor(host.gridColumns) || 1))
    );
}
