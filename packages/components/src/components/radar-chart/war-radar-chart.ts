import { html } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { defineFeatures } from '../../base/features.js';
import { type WarRadarChartPreset } from './radar-chart-types.js';
import { presets } from './radar-chart-presets.js';

import { getRadarChartHost } from './radar-chart-host.js';
import { RadarChartBaseViewProperties } from './radar-chart-base-view-properties.js';

/**
 * Radar (spider) and polar bar chart. Axes are listed clockwise from twelve
 * o'clock; each series is one polygon.
 *
 * @element war-radar-chart
 * @fires {CustomEvent} war-item-click - A vertex was activated (cancelable).
 * @fires {CustomEvent} war-item-hover - The pointer entered a vertex.
 * @fires {CustomEvent} war-item-menu - Context menu of a vertex was requested (cancelable).
 * @fires {CustomEvent} war-selection-change - The selection changed.
 * @fires {CustomEvent} war-legend-toggle - A series is about to be shown or hidden (cancelable).
 * @fires {CustomEvent} war-value-input - A value was changed by the user.
 * @fires {CustomEvent} war-data-warning - The data has problems.
 * @fires {CustomEvent} war-data-error - Records could not be used.
 * @fires {CustomEvent} war-load - `source` delivered records.
 * @fires {CustomEvent} war-frame-change - The shown period changed.
 * @fires {CustomEvent} war-theme-change - The theme changed.
 * @slot header - Content above the chart.
 * @slot footer - Content below the chart.
 * @csspart mark - One vertex.
 * @csspart series - The polygon of a series.
 * @csspart grid - Rings and spokes.
 * @csspart axis-label - One axis name.
 * @csspart legend - The legend.
 * @csspart tooltip - The tooltip.
 * @csspart table - The data table.
 * @cssprop --war-chart-color-1 - First series colour (up to 12).
 * @cssprop --war-chart-grid-color - Ring and spoke colour.
 */
export class WarRadarChart extends RadarChartBaseViewProperties {
  constructor() {
    super();
    this.height = 300;
  }

  /** Loaded when its properties are set; `full` loads all. */
  static override features = defineFeatures({
    editable: {
      props: { editable: false },
      load: () => import('./features/editable.js'),
    },
    zoomcontrols: {
      props: { zoomControls: false },
      load: () => import('./features/zoomcontrols.js'),
    },
    overlays: {
      props: {
        zones: undefined,
        annotations: undefined,
        references: undefined,
        range: false,
        average: false,
        compareData: undefined,
      },
      load: () => import('./features/overlays.js'),
    },
  });

  /** Registers named defaults that the `preset` property applies. */
  static registerPreset(name: string, options: WarRadarChartPreset): void {
    presets.set(name, options);
  }

  override render() {
    return html`${super.render()}${this.renderFeature('zoomcontrols')}`;
  }

  override connectedCallback(): void {
    const host = getRadarChartHost(this);
    super.connectedCallback();
    const root = this.renderRoot as ShadowRoot;
    const listeners = [
      ['keydown', host.zoomKey],
      ['keydown', host.keys],
      ['pointerdown', host.down],
      ['pointermove', host.handleMove],
      ['pointerup', host.release],
    ] as const;
    for (const [name, run] of listeners)
      root.addEventListener(name, run as EventListener, true);
    this.disposables.add(() => {
      for (const [name, run] of listeners)
        root.removeEventListener(name, run as EventListener, true);
    });
  }


  protected override updated(): void {
    this.toggleAttribute('zoomed', this.zoom > 1);
    const node = this.renderRoot.querySelector<SVGSVGElement>('svg');
    if (node) node.style.touchAction = this.editable ? 'none' : '';
  }
}

defineWarElement('radar-chart', WarRadarChart);

declare global {
  interface HTMLElementTagNameMap {
    'war-radar-chart': WarRadarChart;
  }
}

export { type WarRadarChartIndicator, type WarRadarChartSeries, type WarRadarChartZone, type WarRadarChartScore, type WarRadarChartPreset } from './radar-chart-types.js';
