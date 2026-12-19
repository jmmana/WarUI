import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { scrollAreaStyles } from './scroll-area-styles.js';
import { defineFeatures } from '../../base/features.js';
import { type WarScrollAreaOrientation, type WarScrollAreaOverflow, type WarScrollAreaGutter, type WarScrollAreaScrollbar, type WarScrollAreaVisibility, type WarScrollAreaVariant, type WarScrollAreaSize, type WarScrollAreaColor, type WarScrollAreaTheme, type WarScrollAreaTrackClick, type WarScrollAreaChain, type WarScrollAreaOverscroll, type WarScrollAreaPrintMode, type WarScrollAreaEasing, type WarScrollAreaAnchor, type WarScrollAreaSnap, type WarScrollAreaMomentum, type WarScrollAreaShadows, type WarScrollAreaEdgeFeedback, type WarScrollAreaEdge, type WarScrollAreaCommand, type WarScrollAreaMarker, type WarScrollAreaScrollOptions, type WarScrollAreaElementOptions, type WarScrollAreaMetrics, type WarScrollAreaScrollState, type WarScrollAreaEdgeDetail, type WarScrollAreaTooltipFormat, type WarScrollAreaOverflowDetail, type WarScrollAreaDragDetail, type WarScrollAreaStateDetail, type WarScrollAreaPinDetail, type WarScrollAreaSnapDetail, type WarScrollAreaWindowDetail, type WarScrollAreaOverscrollDetail, type WarScrollAreaKeyDetail, type WarScrollAreaZoomDetail } from './scroll-area-types.js';
import type { PropertyDeclarations } from 'lit';
import { ScrollAreaBaseAppearanceProperties } from './scroll-area-base-appearance-properties.js';
import { ScrollAreaBaseBehaviorProperties } from './scroll-area-base-behavior-properties.js';

export type { WarScrollAreaOrientation, WarScrollAreaOverflow, WarScrollAreaGutter, WarScrollAreaScrollbar, WarScrollAreaVisibility, WarScrollAreaVariant, WarScrollAreaSize, WarScrollAreaColor, WarScrollAreaTheme, WarScrollAreaTrackClick, WarScrollAreaChain, WarScrollAreaOverscroll, WarScrollAreaPrintMode, WarScrollAreaEasing, WarScrollAreaAnchor, WarScrollAreaSnap, WarScrollAreaMomentum, WarScrollAreaShadows, WarScrollAreaEdgeFeedback, WarScrollAreaEdge, WarScrollAreaCommand, WarScrollAreaMarker, WarScrollAreaScrollOptions, WarScrollAreaElementOptions, WarScrollAreaMetrics, WarScrollAreaScrollState, WarScrollAreaEdgeDetail, WarScrollAreaTooltipFormat, WarScrollAreaOverflowDetail, WarScrollAreaDragDetail, WarScrollAreaStateDetail, WarScrollAreaPinDetail, WarScrollAreaSnapDetail, WarScrollAreaWindowDetail, WarScrollAreaOverscrollDetail, WarScrollAreaKeyDetail, WarScrollAreaZoomDetail } from './scroll-area-types.js';

let ids = 0;

/**
 * Scroll container with custom, accessible scrollbars, edge cues, programmatic
 * control, gestures and position state.
 * @tag war-scroll-area
 *
 * @slot - Scrollable content.
 * @slot sticky-start - Content pinned above the viewport.
 * @slot sticky-end - Content pinned below the viewport.
 * @csspart base - Outer column.
 * @csspart area - Box holding the viewport and bars.
 * @csspart viewport - Scrolling element.
 * @csspart content - Content wrapper.
 * @csspart scrollbar-y - Vertical bar.
 * @csspart scrollbar-x - Horizontal bar.
 * @csspart track - Bar track.
 * @csspart thumb-y - Vertical thumb.
 * @csspart thumb-x - Horizontal thumb.
 * @csspart corner - Junction of the two bars.
 * @csspart marker - Track marker.
 * @csspart edge - Edge shadow.
 * @csspart tooltip - Position tooltip.
 * @csspart arrow - Arrow button.
 *
 * @fires {CustomEvent<WarScrollAreaScrollState>} war-scroll - The position changed.
 * @fires {CustomEvent<WarScrollAreaScrollState>} war-scroll-end - Scrolling stopped.
 * @fires {CustomEvent<WarScrollAreaEdgeDetail>} war-reach-start - Top or inline start reached.
 * @fires {CustomEvent<WarScrollAreaEdgeDetail>} war-reach-end - Bottom or inline end reached.
 * @fires {CustomEvent<WarScrollAreaOverflowDetail>} war-overflow-change - Overflow appeared or vanished.
 * @fires {CustomEvent<WarScrollAreaMetrics>} war-metrics-change - Content or viewport size changed.
 * @fires {CustomEvent<WarScrollAreaEdgeDetail>} war-scroll-chain - Input passed on to the parent.
 * @fires {CustomEvent<WarScrollAreaDragDetail>} war-thumb-drag-start - Thumb drag began.
 * @fires {CustomEvent<WarScrollAreaDragDetail>} war-thumb-drag - Thumb moved.
 * @fires {CustomEvent<WarScrollAreaDragDetail>} war-thumb-drag-end - Thumb drag ended.
 * @fires {CustomEvent<WarScrollAreaMarker>} war-marker-click - A marker was chosen.
 * @fires {CustomEvent<WarScrollAreaStateDetail>} war-state-change - idle, hover, scrolling or dragging.
 * @fires {CustomEvent<WarScrollAreaPinDetail>} war-pin-change - Stick-to-bottom state changed.
 * @fires {CustomEvent<WarScrollAreaSnapDetail>} war-snap-change - Another child is snapped.
 * @fires {CustomEvent<WarScrollAreaEdgeDetail>} war-load-more - The load threshold was crossed.
 * @fires {CustomEvent<WarScrollAreaWindowDetail>} war-viewport-change - Visible virtual window.
 * @fires {CustomEvent<WarScrollAreaOverscrollDetail>} war-overscroll-change - Input pushed past an edge.
 * @fires {CustomEvent<WarScrollAreaEdgeDetail>} war-edge-feedback - Glow or stretch shown.
 * @fires {CustomEvent<null>} war-refresh - Pull to refresh released.
 * @fires {CustomEvent<WarScrollAreaKeyDetail>} war-key-scroll - A keyboard command ran.
 * @fires {CustomEvent<WarScrollAreaZoomDetail>} war-zoom-change - Zoom changed.
 */
export class WarScrollArea extends ScrollAreaBaseBehaviorProperties {
  static override properties: PropertyDeclarations = {
    ...ScrollAreaBaseAppearanceProperties.properties,
    ...ScrollAreaBaseBehaviorProperties.properties,
  };

  static override styles = [WarElement.styles, scrollAreaStyles];

  /** Loaded when one of their properties is set; `scroll-area/full` loads all. */
  static override features = defineFeatures({
    gesture: {
      props: {
        dragToScroll: false,
        pullToRefresh: false,
        autoScrollOnDrag: false,
        momentum: 'native',
      },
      load: () => import('./features/gesture.js'),
    },
  });
}

defineWarElement('scroll-area', WarScrollArea);

declare global {
  interface HTMLElementTagNameMap {
    'war-scroll-area': WarScrollArea;
  }
}

/** Registers a scoped copy of the element under another tag name. */
export function defineWarScrollArea(
  tagName: string,
  registry: CustomElementRegistry = customElements,
): string {
  if (!registry.get(tagName))
    registry.define(tagName, class extends WarScrollArea {});
  return tagName;
}
