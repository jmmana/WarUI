import { TimelineDataPropertiesBase } from './timeline-base-data-properties.js';
import { TimelineInteractionPropertiesBase } from './timeline-base-interaction-properties.js';
import { TimelineRuntimePropertiesBase } from './timeline-base-runtime-properties.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { timelineStyles } from './timeline-styles.js';
import { defineFeatures } from '../../base/features.js';

export type { WarTimelineOrientation, WarTimelineCommand, WarTimelineType, WarTimelineGroup, WarTimelineBand, WarTimelinePreset, WarTimelineReminder, WarTimelineAdapter, WarTimelineChangeDetail, WarTimelineSelectDetail } from './timeline-types.js';


/**
 * Event timeline with even or time-proportional layouts, grouping, navigation,
 * editing, analysis, export and localisation.
 * @tag war-timeline
 *
 * @slot empty - Empty state content.
 * @slot loading - Loading state content.
 * @slot tooltip - Extra content in the detail box.
 * @csspart base - Outer box.
 * @csspart scroller - Scrolling area.
 * @csspart item - One event row.
 * @csspart event - Event card.
 * @csspart marker - Rail marker.
 * @csspart connector - Rail line.
 * @csspart opposite - Content across from the card.
 * @csspart title - Event title.
 * @csspart time - Event time.
 * @csspart axis - Time axis.
 * @csspart tick - Axis tick.
 * @csspart band - Era band.
 * @csspart now - Now line.
 * @csspart overview - Minimap.
 * @csspart toolbar - Toolbar.
 * @csspart panel - Detail panel.
 *
 * @fires {CustomEvent<WarTimelineSelectDetail>} war-select - An event was selected.
 * @fires {CustomEvent<string>} war-value-change - The selected id changed; the detail is the id.
 * @fires {CustomEvent<WarTimelineChangeDetail>} war-change - Events were added, edited, moved or removed.
 * @fires {CustomEvent<{id: string}>} war-open - Details were opened.
 * @fires {CustomEvent<{id: string, action: string}>} war-action - An event action ran.
 * @fires {CustomEvent<{id: string}>} war-comment - A comment was added.
 * @fires {CustomEvent<{start: string, end: string}>} war-range-select - A time range was dragged.
 * @fires {CustomEvent<{zoom: number}>} war-zoom-change - Zoom changed.
 * @fires {CustomEvent<{count: number}>} war-load-window - More events arrived.
 * @fires {CustomEvent<{id: string, title: string}>} war-reminder - A reminder is due.
 * @fires {CustomEvent<{type: string}>} war-interaction - Any interaction, for your own analytics.
 * @fires {CustomEvent<{message: string}>} war-error - The data could not be read.
 * @fires {CustomEvent<null>} war-retry - Retry was requested.
 * @fires {CustomEvent<{locale: string}>} war-locale-change - Locale or direction changed.
 * @fires {CustomEvent<{ms: number}>} war-over-budget - A render exceeded `renderBudget`.
 */
export class WarTimeline extends TimelineRuntimePropertiesBase {

  /** Loaded when `overview` or `data-table` is set; `timeline/full` loads all. */
  static override features = defineFeatures({
    scaled: {
      props: { spacing: 'even' },
      load: () => import('./features/scaled.js'),
    },
    authoring: {
      props: { editable: false, deletable: false, commentable: false },
      load: () => import('./features/authoring.js'),
    },
    overview: {
      props: { overview: false },
      load: () => import('./features/overview.js'),
    },
    links: {
      props: { links: undefined },
      load: () => import('./features/links.js'),
    },
    menu: {
      props: { contextMenu: false },
      load: () => import('./features/menu.js'),
    },
    theming: {
      props: { theme: 'auto', brand: '' },
      load: () => import('./features/theming.js'),
    },
    dragging: {
      props: {
        draggable: false,
        resizable: false,
        creatable: false,
        rangeSelect: false,
        pan: false,
      },
      load: () => import('./features/dragging.js'),
    },
    table: {
      props: { dataTable: false },
      load: () => import('./features/table.js'),
    },
  });

  static override styles = [WarElement.styles, timelineStyles];
  static override properties = {
    ...TimelineDataPropertiesBase.properties,
    ...TimelineInteractionPropertiesBase.properties,
    ...TimelineRuntimePropertiesBase.properties,
  };

}

defineWarElement('timeline', WarTimeline);

declare global {
  interface HTMLElementTagNameMap {
    'war-timeline': WarTimeline;
  }
}

/** Registers a scoped copy of the element under another tag name. */
export function defineWarTimeline(
  tagName: string,
  registry: CustomElementRegistry = customElements,
): string {
  if (!registry.get(tagName))
    registry.define(tagName, class extends WarTimeline {});
  return tagName;
}
