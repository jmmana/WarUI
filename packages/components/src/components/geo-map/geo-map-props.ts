/* Reactive properties of `war-geo-map`. */
import type { PropertyDeclarations } from 'lit';
import { WarElement } from '../../base/war-element.js';
import { getGeoMapHost } from './geo-map-host.js';
import { createInteractions } from './geo-map-keyboard-facade.js';
import type {
  WarGeoA11y,
  WarGeoAnnouncementFormatter,
  WarGeoMessages,
  WarGeoUnitSystem,
  WarGeoCameraSequence,
  WarGeoCameraStep,
  WarGeoClassMethod,
  WarGeoInteractionOptions,
  WarGeoInteractions,
  WarGeoSequenceOptions,
  WarGeoMapFlow,
  WarGeoMapPoint,
  WarGeoMapProvider,
  WarGeoMapRegion,
  WarGeoMapSource,
  WarGeoMapTable,
  WarGeoProjection,
  WarGeoScale,
} from './geo-map-types.js';

/** Data, colour and interaction properties of the map. */
export abstract class GeoMapProps extends WarElement {
  static override properties: PropertyDeclarations = {
    regions: { attribute: false },
    objectName: { type: String, attribute: 'object-name' },
    featureKey: { type: String, attribute: 'feature-key' },
    featureName: { type: String, attribute: 'feature-name' },
    data: { attribute: 'data', type: Array },
    keyField: { type: String, attribute: 'key-field' },
    valueField: { type: String, attribute: 'value-field' },
    projection: { type: String },
    scale: { type: String },
    steps: { type: Number },
    classMethod: { type: String, attribute: 'class-method' },
    breaks: { attribute: false },
    colors: { attribute: false },
    unit: { type: String },
    valueFormat: { attribute: false },
    formatter: { attribute: false },
    heading: { type: String },
    label: { type: String },
    height: { type: Number },
    legend: { type: String },
    noTooltip: { type: Boolean, attribute: 'no-tooltip' },
    tooltipFormat: { attribute: false },
    selectionMode: { type: String, attribute: 'selection-mode' },
    selected: { attribute: false },
    drill: { type: Boolean },
    path: { attribute: false },
    points: { attribute: false },
    noCluster: { type: Boolean, attribute: 'no-cluster' },
    clusterRadius: { type: Number, attribute: 'cluster-radius' },
    flows: { attribute: false },
    tileUrl: { type: String, attribute: 'tile-url' },
    attribution: { type: String },
    maxZoom: { type: Number, attribute: 'max-zoom' },
    noZoom: { type: Boolean, attribute: 'no-zoom' },
    noWheelZoom: { type: Boolean, attribute: 'no-wheel-zoom' },
    table: { type: String },
    loading: { type: Boolean, reflect: true },
    error: { type: String },
    emptyText: { type: String, attribute: 'empty-text' },
    locale: { type: String },
    a11yMessages: { attribute: false },
    unitSystem: { type: String, attribute: 'unit-system' },
    mirrorToolbarKeys: { attribute: false },
    formatAnnouncement: { attribute: false },
    onMissingTranslation: { attribute: false },
    interactionOptions: { state: true },
    a11y: { attribute: false },
  };

  /** @internal What `interactions` was set to. */
  declare interactionOptions: WarGeoInteractionOptions | undefined;
  /** Accessibility options, such as announcing where the view is. */
  declare a11y: WarGeoA11y | undefined;

  /** The keys of the map: a preset, bindings of your own and their legend. */
  get interactions(): WarGeoInteractions {
    return createInteractions(
      getGeoMapHost(this),
      this.interactionOptions ?? {},
      (next) => (this.interactionOptions = next),
    );
  }

  set interactions(options: WarGeoInteractionOptions) {
    this.interactionOptions = options;
  }

  /** A tour of camera moves that can be paused, skipped and interrupted. */
  async createCameraSequence(
    steps: readonly WarGeoCameraStep[],
    options: WarGeoSequenceOptions = {},
  ): Promise<WarGeoCameraSequence> {
    const code = await import('./geo-map-sequence.js');
    return code.createSequence(getGeoMapHost(this), steps, options);
  }

  /** GeoJSON, TopoJSON or a function that loads the regions of a drill path. */
  declare regions: WarGeoMapSource | WarGeoMapProvider | undefined;
  /** TopoJSON object to draw; the first one by default. */
  declare objectName: string;
  /** Feature property with the region key; `feature.id` when it has none. */
  declare featureKey: string;
  /** Feature property with the region name. */
  declare featureName: string;
  /** One record per region with a value. */
  declare data: unknown[];
  declare keyField: string;
  declare valueField: string;
  /** Empty: equal-area, or Mercator when there are tiles. */
  declare projection: WarGeoProjection | '';
  declare scale: WarGeoScale;
  /** Number of classes of a stepped scale. */
  declare steps: number;
  declare classMethod: WarGeoClassMethod;
  /** Own class limits; on a continuous scale the first and last are its ends. */
  declare breaks: number[] | undefined;
  /** Class colours in order, or a colour per category. */
  declare colors: string[] | Record<string, string> | undefined;
  declare unit: string;
  declare valueFormat: Intl.NumberFormatOptions | undefined;
  declare formatter: ((value: number) => string) | undefined;
  declare heading: string;
  /** Accessible name; the heading when empty. */
  declare label: string;
  /** Height of the drawing in pixels. */
  declare height: number;
  declare legend: 'bottom' | 'none';
  declare noTooltip: boolean;
  declare tooltipFormat: ((region: WarGeoMapRegion) => string) | undefined;
  declare selectionMode: 'none' | 'single' | 'multiple';
  /** Keys of the chosen regions. */
  declare selected: string[];
  /** A click on a region goes one level down instead of selecting. */
  declare drill: boolean;
  /** Keys of the regions drilled into. */
  declare path: string[];
  declare points: WarGeoMapPoint[] | undefined;
  declare noCluster: boolean;
  declare clusterRadius: number;
  declare flows: WarGeoMapFlow[] | undefined;
  /** Raster tiles with `{z}`, `{x}` and `{y}`; drawn in Mercator. */
  declare tileUrl: string;
  /** Credit shown over the tiles; required by most tile services. */
  declare attribution: string;
  declare maxZoom: number;
  declare noZoom: boolean;
  declare noWheelZoom: boolean;
  declare table: WarGeoMapTable;
  declare loading: boolean;
  declare error: string;
  declare emptyText: string;
  declare locale: string;
  /** Own texts by catalogue key; the others come from the language. */
  declare a11yMessages: WarGeoMessages | undefined;
  /** Units of announced distances; `auto` follows the locale. */
  declare unitSystem: WarGeoUnitSystem | undefined;
  /** Right-to-left toolbar arrows follow what is seen; on by default. */
  declare mirrorToolbarKeys: boolean;
  /** Rewords what the live region says. */
  declare formatAnnouncement: WarGeoAnnouncementFormatter | undefined;
  /** Called once for each text the language of the map does not have. */
  declare onMissingTranslation:
    ((key: string, locale: string) => void) | undefined;

  constructor() {
    super();
    this.regions = undefined;
    this.objectName = '';
    this.featureKey = 'id';
    this.featureName = 'name';
    this.data = [];
    this.keyField = 'key';
    this.valueField = 'value';
    this.projection = '';
    this.scale = 'continuous';
    this.steps = 5;
    this.classMethod = 'equal';
    this.unit = '';
    this.heading = '';
    this.label = '';
    this.height = 420;
    this.legend = 'bottom';
    this.noTooltip = false;
    this.selectionMode = 'none';
    this.selected = [];
    this.drill = false;
    this.path = [];
    this.noCluster = false;
    this.clusterRadius = 40;
    this.tileUrl = '';
    this.attribution = '';
    this.maxZoom = 32;
    this.noZoom = false;
    this.noWheelZoom = false;
    this.table = 'toggle';
    this.loading = false;
    this.error = '';
    this.emptyText = '';
    this.locale = '';
    this.mirrorToolbarKeys = true;
  }
}
