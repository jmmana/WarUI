import type { PropertyValues } from 'lit';
import type { DataViewHost } from './data-view-host.js';
import type { WarDataView } from './war-data-view.js';
import { scheduleMasonry } from './data-view-masonry-strip-index.js';
import { syncPointer } from './data-view-persisted-highlight.js';
import { syncPoll } from './data-view-group-paging-polling.js';
import { syncResponsiveObserver } from './data-view-responsive-templates.js';

/** Reacts to changed layout, density and breakpoint properties before an update. */
export function getWillUpdateLayout(host: DataViewHost, changes: PropertyValues<WarDataView>): void {
  if (changes.has('pollingInterval') || changes.has('pauseWhenHidden'))
    syncPoll(host);
  if (changes.has('rowColumns') || changes.has('tableWidth'))
    host.style.setProperty(
      '--war-data-view-row-template',
      host.isStacked()
        ? '1fr'
        : host.shownColumns()
            .map((column) => column.width ?? '1fr')
            .join(' ') || '1fr',
    );
  handleHasOfWillUpdateLayoutEarly(changes, host);
  if (changes.has('pointerAdaptive') || changes.has('coarsePointerSafeguard'))
    syncPointer(host);
  if (changes.has('tableReflow')) {
    syncResponsiveObserver(host);
    host.measureTable();
  }
  if (changes.has('breakpoints') || changes.has('breakpointBasis')) {
    syncResponsiveObserver(host);
    host.updateBreakpoints();
  }
}

/** Handles has of will update layout early for willUpdateLayout. */
function handleHasOfWillUpdateLayoutEarly(changes: PropertyValues<WarDataView>, host: DataViewHost) {
  if (changes.has('density') || changes.has('densityTokens')) {
    const presets: Record<string, Record<string, string>> = {
      comfortable: {
        'item-padding': '0.75rem 1rem',
        'font-size': '1rem',
        'media-size': '3rem',
      },
      standard: {
        'item-padding': '0.5rem 0.75rem',
        'font-size': '0.9375rem',
        'media-size': '2.5rem',
      },
      compact: {
        'item-padding': '0.25rem 0.5rem',
        'font-size': '0.875rem',
        'media-size': '2rem',
      },
    };
    const tokens = {
      ...(presets[host.density] ?? presets.standard!),
      ...host.densityTokens,
    };
    for (const [name, value] of Object.entries(tokens))
      host.style.setProperty(`--war-data-view-${name}`, String(value));
  }
  handleHasForWillUpdateLayout(changes, host);
  if (changes.has('stickyOffset') ||
    changes.has('stickyHeader') ||
    changes.has('stickyFooter')) {
    host.style.setProperty(
      '--war-data-view-sticky-offset',
      `${Math.max(0, Number(host.stickyOffset) || 0)}px`
    );
    host.style.setProperty(
      '--war-data-view-sticky-padding',
      `${Math.max(0, Number(host.stickyOffset) || 0) + (host.stickyHeader ? 48 : 0)}px`
    );
  }
  if (changes.has('deviceProfiles') && !host.breakpoints) {
    if (host.deviceProfiles === 'recommended')
      host.breakpoints = (host.constructor as unknown as typeof WarDataView).recommendedProfiles;
  }
}

/** Handles has for will update layout for willUpdateLayout. */
function handleHasForWillUpdateLayout(changes: PropertyValues<WarDataView>, host: DataViewHost) {
  if (changes.has('gap') ||
    changes.has('rowGap') ||
    changes.has('columnGap')) {
    host.style.setProperty(
      '--war-data-view-row-gap',
      host.resolveGap(host.rowGap ?? host.gap)
    );
    host.style.setProperty(
      '--war-data-view-column-gap',
      host.resolveGap(host.columnGap ?? host.gap)
    );
    scheduleMasonry(host);
  }
  if (changes.has('mediaAspectRatio') ||
    changes.has('mediaFit') ||
    changes.has('mediaLazy') ||
    changes.has('mediaFallbackSrc') ||
    changes.has('mediaPlaceholderTemplate') ||
    changes.has('mediaFallbackTemplate') ||
    changes.has('mediaFocalPoint') ||
    changes.has('mediaPlaceholder')) {
    const ratio = host.parseRatio(host.mediaAspectRatio);
    host.style.setProperty('--war-data-view-media-ratio', ratio ?? 'auto');
    host.style.setProperty(
      '--war-data-view-media-fit',
      host.mediaFit === 'contain' ? 'contain' : 'cover'
    );
    const point = host.mediaFocalPoint;
    host.style.setProperty(
      '--war-data-view-media-position',
      point ? `${point.x * 100}% ${point.y * 100}%` : '50% 50%'
    );
    if (host.mediaPlaceholder)
      host.style.setProperty(
        '--war-data-view-media-placeholder',
        host.mediaPlaceholder
      );
    else host.style.removeProperty('--war-data-view-media-placeholder');
  }
}
