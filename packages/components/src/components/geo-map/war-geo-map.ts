import { nothing, type PropertyValues, type TemplateResult } from 'lit';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { en } from '@warlockcode/warui-core/i18n/messages/geo-map';
import {
  fitBounds,
  type GeoFit,
  type GeoView,
} from '@warlockcode/warui-core/geo/view';
import { defineFeatures } from '../../base/features.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { createWidthWatcher } from '../../base/size-watch.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { chartStyles } from '../chart-kit/chart-styles.js';
import type { GeoColors } from './geo-map-colors.js';
import { getRegionDetail } from './geo-map-data.js';
import { applyWidth, updateMap } from './geo-map-update.js';
import { setMapView, applyZoom, applyBoundsZoom } from './geo-map-actions.js';
import type { GeoModel } from './geo-map-model.js';
import { loadRegions } from './geo-map-source.js';
import { renderGeoMap } from './geo-map-render.js';
import { geoMapStyles } from './geo-map-styles.js';
import { GeoMapProps } from './geo-map-props.js';
import { getGeoMapHost, type GeoMapPart, type GeoTip } from './geo-map-host.js';
import type { GeoShape } from '@warlockcode/warui-core/geo/geo-types';
import type {
  WarGeoMapExportKind,
  WarGeoMapRegion,
  WarGeoMapView,
} from './geo-map-types.js';

registerMessages('geoMap', 'en', en);

export type * from './geo-map-types.js';

const watchWidth = createWidthWatcher();

/**
 * Map of regions and places for data: a choropleth from your GeoJSON or
 * TopoJSON, bubbles with clustering, flow lines, zoom, selection, drill down,
 * optional raster tiles, a sortable data table and SVG, PNG and CSV export. It
 * ships no map data and never calls a server on its own.
 *
 * @element war-geo-map
 * @fires {CustomEvent} war-region-click - A region was activated (cancelable).
 * @fires {CustomEvent} war-point-click - A bubble or cluster was activated (cancelable).
 * @fires {CustomEvent} war-selection-change - The chosen regions changed.
 * @fires {CustomEvent} war-drill - About to go down or back up a level (cancelable).
 * @fires {CustomEvent} war-view-change - The zoom or position changed.
 * @fires {CustomEvent} war-load - A provider or TopoJSON source delivered regions.
 * @fires {CustomEvent} war-data-error - The regions could not be read.
 * @csspart chart - The whole component.
 * @csspart toolbar - Back, title and zoom buttons.
 * @csspart title - The heading.
 * @csspart back - Back button of a drilled map.
 * @csspart zoom-in - Zoom in button.
 * @csspart zoom-out - Zoom out button.
 * @csspart reset - Button that shows the whole map.
 * @csspart map - Box of the drawing.
 * @csspart svg - The drawing.
 * @csspart region - One region.
 * @csspart point - One bubble.
 * @csspart cluster - One group of bubbles.
 * @csspart flow - One flow line.
 * @csspart stack - List of the points that no zoom separates.
 * @csspart tile - One raster tile.
 * @csspart attribution - Credit of the tiles.
 * @csspart tooltip - The tooltip.
 * @csspart legend - The legend.
 * @csspart table-toggle - Button that shows the data table.
 * @csspart table - The data table.
 * @csspart state - Loading, error and empty box.
 * @cssprop --war-geo-low - Colour of the lowest value.
 * @cssprop --war-geo-high - Colour of the highest value.
 * @cssprop --war-geo-no-data - Fill of regions without a value.
 * @cssprop --war-geo-stroke - Region border.
 * @cssprop --war-geo-selected - Border of a chosen region.
 * @cssprop --war-geo-water - Background of the map.
 * @cssprop --war-geo-point - Bubble colour.
 * @cssprop --war-geo-cluster - Fill of a cluster.
 * @cssprop --war-geo-flow - Flow line colour.
 */
export class WarGeoMap extends GeoMapProps {
  static override properties = {
    ...GeoMapProps.properties,
    shapes: { state: true },
    sourceState: { state: true },
    view: { state: true },
    measured: { state: true },
    tip: { state: true },
    stack: { state: true },
    focusKey: { state: true },
    markerFocus: { state: true },
    hiddenClasses: { state: true },
    isTableOpen: { state: true },
    announcement: { state: true },
  };

  static override styles = [WarElement.styles, chartStyles, geoMapStyles];

  /** Loaded when the application uses them. */
  static override features = defineFeatures({
    // On unless turned off: the core asks for these after reading the props.
    keyboard: { props: {}, load: () => import('./features/keyboard.js') },
    zoom: { props: {}, load: () => import('./features/zoom.js') },
    tooltip: { props: {}, load: () => import('./features/tooltip.js') },
    legend: { props: {}, load: () => import('./features/legend.js') },
    projection: {
      props: { projection: '', tileUrl: '' },
      load: () => import('./features/projection.js'),
    },
    selection: {
      props: { selectionMode: 'none', selected: [] },
      load: () => import('./features/selection.js'),
    },
    drill: {
      props: { drill: false, path: [] },
      load: () => import('./features/drill.js'),
    },
    layers: {
      // Named with their defaults: the Retry notice reads them.
      props: { points: undefined, flows: undefined },
      load: () => import('./features/layers.js'),
    },
    tiles: {
      props: { tileUrl: '' },
      load: () => import('./features/tiles.js'),
    },
    table: {
      props: { table: 'toggle', isTableOpen: false },
      load: () => import('./features/table.js'),
    },
  });

  declare private shapes: GeoShape[];
  declare private sourceState: '' | 'loading' | 'error';
  declare private view: GeoView;
  declare private measured: number;
  declare private tip: GeoTip | null;
  declare private stack: number[] | null;
  declare private focusKey: string;
  declare private markerFocus: number;
  declare private hiddenClasses: string[];
  declare private isTableOpen: boolean;
  declare private announcement: string;

  private model!: GeoModel;
  private colorScale!: GeoColors;
  private records = new Map<string, unknown>();
  private version = 0;
  private isDragged = false;
  private readonly clipId = `war-geo-${Math.random().toString(36).slice(2, 8)}`;

  constructor() {
    super();
    this.shapes = [];
    this.sourceState = '';
    this.view = { k: 1, x: 0, y: 0 };
    this.measured = 0;
    this.tip = null;
    this.stack = null;
    this.focusKey = '';
    this.markerFocus = 0;
    this.hiddenClasses = [];
    this.isTableOpen = false;
    this.announcement = '';
  }

  private get resolvedLocale(): string {
    return resolveLocale(
      this.locale || closestAttribute(this, 'lang') || WarUIConfig.get().locale,
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(
      watchLocale(this, () => {
        this.version++;
        this.requestUpdate();
      }),
    );
    this.disposables.add(watchWidth(this, (width) => this.handleResize(width)));
    this.disposables.add(() => getGeoMapHost(this).abort?.abort());
  }

  private handleResize(width: number): void {
    applyWidth(getGeoMapHost(this), width);
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    updateMap(getGeoMapHost(this), changed);
  }

  private getSize(): { width: number; height: number } {
    return { width: this.measured || 640, height: this.height };
  }

  private getFit(): GeoFit {
    const { width, height } = this.getSize();
    return fitBounds(this.model.bounds, width, height);
  }

  private formatText(
    key: string,
    values?: Record<string, string | number>,
  ): string {
    return lookupMessage(key, this.resolvedLocale, values);
  }

  private renderPart(name: GeoMapPart): unknown {
    return this.renderFeature(name);
  }

  private toggleTable(): void {
    this.isTableOpen = !this.isTableOpen;
  }

  override render(): TemplateResult | typeof nothing {
    return renderGeoMap(getGeoMapHost(this));
  }

  /** Zooms in one step. */
  zoomIn(): void {
    applyZoom(getGeoMapHost(this), 1.5);
  }

  /** Zooms out one step. */
  zoomOut(): void {
    applyZoom(getGeoMapHost(this), 1 / 1.5);
  }

  /** Shows the whole map. */
  resetView(): void {
    setMapView(getGeoMapHost(this), { k: 1, x: 0, y: 0 });
  }

  /** The current zoom and offset. */
  getView(): WarGeoMapView {
    const { k, x, y } = this.view;
    return { zoom: k, x, y };
  }

  /** Restores a view read with `getView()`; limits apply. */
  setView({ zoom, x, y }: WarGeoMapView): void {
    setMapView(getGeoMapHost(this), { k: zoom, x, y });
  }

  /** Zooms to one region; false when there is no region with that key. */
  zoomToRegion(key: string): boolean {
    const region = this.model?.regions.find((r) => r.id === key);
    if (region) applyBoundsZoom(getGeoMapHost(this), region.bounds);
    return !!region;
  }

  /** Every drawn region with its value. */
  getRegions(): WarGeoMapRegion[] {
    const host = getGeoMapHost(this);
    return (this.model?.regions ?? []).map((r) => getRegionDetail(host, r));
  }

  /** Asks the provider for the regions again, or reads `regions` again. */
  reload(): void {
    loadRegions(getGeoMapHost(this));
  }

  /** The map and its legend as SVG text, without tiles. */
  async toSVG(): Promise<string> {
    const code = await import('./geo-map-export.js');
    return code.getSvgText(getGeoMapHost(this));
  }

  /** The map and its legend as a PNG, without tiles. */
  async toPNG(scale = 2): Promise<Blob> {
    const code = await import('./geo-map-export.js');
    return code.createPngBlob(getGeoMapHost(this), scale);
  }

  /** The figures of regions, places and flows as CSV text. */
  async toCSV(): Promise<string> {
    const code = await import('./geo-map-export.js');
    return code.getCsvText(getGeoMapHost(this));
  }

  /** Saves the map as a file. */
  async download(kind: WarGeoMapExportKind = 'png'): Promise<void> {
    const code = await import('./geo-map-export.js');
    await code.emitDownload(getGeoMapHost(this), kind);
  }
}

defineWarElement('geo-map', WarGeoMap);

declare global {
  interface HTMLElementTagNameMap {
    'war-geo-map': WarGeoMap;
  }
}
