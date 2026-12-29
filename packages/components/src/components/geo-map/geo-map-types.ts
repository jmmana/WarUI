import type { Message } from '@warlockcode/warui-core/i18n/catalog';
import type { GeoInput } from '@warlockcode/warui-core/geo/geometry';
import type { WarTopology } from '@warlockcode/warui-core/geo/topology';

export type { WarGeoProjection } from '@warlockcode/warui-core/geo/geo-types';
export type {
  WarGeoScale,
  WarGeoClassMethod,
} from '@warlockcode/warui-core/geo/classify';

/** A place drawn as a bubble; its area follows `value`. */
export interface WarGeoMapPoint {
  readonly id?: string;
  readonly lon: number;
  readonly lat: number;
  readonly label?: string;
  readonly value?: number;
  readonly color?: string;
}

/** A line between two places: a point id, a region key or `[lon, lat]`. */
export interface WarGeoMapFlow {
  readonly from: string | readonly [number, number];
  readonly to: string | readonly [number, number];
  readonly value?: number;
  readonly label?: string;
}

/** Regions as GeoJSON or TopoJSON. */
export type WarGeoMapSource = GeoInput | WarTopology;

/** Loads the regions of a drill path (`[]` is the top level). */
export type WarGeoMapProvider = (context: {
  path: string[];
  signal: AbortSignal;
}) => Promise<WarGeoMapSource>;

/** What events and `getRegions()` say about one region. */
export interface WarGeoMapRegion {
  readonly key: string;
  readonly name: string;
  readonly value: number | string | undefined;
  /** The record of `data` with this key. */
  readonly data: unknown;
  readonly properties: Readonly<Record<string, unknown>>;
}

/** Zoom (1 shows everything) and the offset of the map in drawing pixels. */
export interface WarGeoMapView {
  readonly zoom: number;
  readonly x: number;
  readonly y: number;
}

export type WarGeoMapExportKind = 'svg' | 'png' | 'csv';
export type WarGeoMapTable = 'toggle' | 'visible' | 'hidden' | 'none';

/** One key of the map: a `key` or a physical `code`, and what it does. */
export interface WarGeoKeyBinding {
  /** `KeyboardEvent.key`; letters match either case. */
  key?: string;
  /** `KeyboardEvent.code`, the physical key; matched before `key`. */
  code?: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  /** Unset: ignored for characters, required up for named keys. */
  shiftKey?: boolean;
  /** A built-in action or a name of your own. */
  action: string;
  /** Text of the legend; the action when empty. */
  label?: string;
  /** Your action; return false to let the key through. */
  run?: WarGeoKeyAction;
}

export type WarGeoKeyAction = (
  map: HTMLElement,
  event: KeyboardEvent,
) => unknown;

export interface WarGeoKeyboardOptions {
  preset?: 'default' | 'wasd' | 'vim';
  /** Added over the preset; the same key replaces it. */
  bindings?: readonly WarGeoKeyBinding[];
  /** Keys, or actions, taken away from the preset. */
  removed?: readonly Partial<WarGeoKeyBinding>[];
  /** Named actions of your own. */
  actions?: Readonly<Record<string, WarGeoKeyAction>>;
  /** False turns off the shortcuts of a single character. */
  singleKeys?: boolean;
  /** Shows the list of the keys in effect under the map. */
  legend?: boolean;
}

export interface WarGeoInteractionOptions {
  keyboard?: WarGeoKeyboardOptions;
}

/** What `map.interactions.keyboard` answers. */
export interface WarGeoKeyboard extends WarGeoKeyboardOptions {
  addBinding(binding: WarGeoKeyBinding): void;
  removeBinding(binding: Partial<WarGeoKeyBinding>): void;
  /** A serialisable copy of the keys in effect. */
  getBindings(): WarGeoKeyBinding[];
}

export interface WarGeoInteractions {
  readonly keyboard: WarGeoKeyboard;
}

/** What a place resolver is told about the view. */
export interface WarGeoCamera {
  zoom: number;
  /** The map is flat and north up: both are always 0. */
  bearing: number;
  pitch: number;
  /** Longitude and latitude of the middle. */
  center: [number, number];
  /** The region nearest to the middle. */
  region: { key: string; name: string } | undefined;
}

export type WarGeoAnnouncementPart =
  'zoom' | 'bearing' | 'pitch' | 'place' | 'scale';

export type WarGeoUnitSystem = 'metric' | 'imperial' | 'auto';

/** Texts by catalogue key, such as `geoMapZoomIn`; plurals by CLDR category. */
export type WarGeoMessages = Readonly<Record<string, Message>>;

export type WarGeoAnnouncementFormatter = (
  message: string,
  context: { locale: string; camera: WarGeoCamera },
) => string;

export interface WarGeoAnnouncementOptions {
  enabled?: boolean;
  /** The name of the place in view. */
  describe?: (camera: WarGeoCamera) => string | Promise<string>;
  /** At most one message in this time; 800 by default. */
  debounceMs?: number;
  include?: readonly WarGeoAnnouncementPart[];
  /** Also announces moves made from code. */
  apiMoves?: boolean;
}

export interface WarGeoA11y {
  announcements?: WarGeoAnnouncementOptions;
}

/** One step of a camera sequence. */
export interface WarGeoCameraStep {
  type: 'flyTo' | 'easeTo' | 'fitBounds' | 'pause';
  /** Longitude and latitude. */
  center?: readonly [number, number];
  zoom?: number;
  /** West, south, east, north. */
  bounds?: readonly [number, number, number, number];
  /** Milliseconds; 1200 for a move, 1000 for a pause. */
  duration?: number;
  /** Milliseconds it stays there before the next step. */
  hold?: number;
  caption?: string;
  onStart?: (map: HTMLElement) => void;
  onEnd?: (map: HTMLElement) => void;
}

export type WarGeoInterruptPolicy = 'pause' | 'stop' | 'ignore';

export interface WarGeoSequenceOptions {
  onUserInterrupt?: WarGeoInterruptPolicy;
  loop?: boolean;
  /** Shows play, pause, previous and next under the map. */
  controls?: boolean;
}

export interface WarGeoCameraSequence {
  readonly state: 'idle' | 'playing' | 'paused' | 'ended';
  readonly index: number;
  onUserInterrupt: WarGeoInterruptPolicy;
  loop: boolean;
  /** Resolves when the last step ends or the sequence is stopped. */
  play(): Promise<void>;
  pause(): void;
  resume(): void;
  next(): void;
  previous(): void;
  stop(): void;
}
