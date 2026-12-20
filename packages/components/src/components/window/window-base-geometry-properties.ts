import { type WarWindowState, type WarWindowArea } from './window-types.js';
import { type PropertyDeclarations } from 'lit';
import { WindowRenderBase } from './window-base-render.js';

/** Declares the geometry, boundary and snapping properties of the window. */
export class WindowGeometryPropertiesBase extends WindowRenderBase {
  static override properties: PropertyDeclarations = {
    open: { type: Boolean, reflect: true },
    heading: {},
    subtitle: {},
    icon: {},
    x: {},
    y: {},
    width: {},
    height: {},
    minWidth: { type: Number, attribute: 'min-width' },
    minHeight: { type: Number, attribute: 'min-height' },
    maxWidth: { type: Number, attribute: 'max-width' },
    maxHeight: { type: Number, attribute: 'max-height' },
    modal: { type: Boolean, reflect: true },
    controlled: { type: Boolean },
    windowState: { attribute: 'window-state' },
    boundary: { reflect: true },
    limitArea: { attribute: false },
    transferTo: { attribute: 'transfer-to' },
    keepVisible: { type: Number, attribute: 'keep-visible' },
    noDrag: { type: Boolean, attribute: 'no-drag', reflect: true },
    handle: {},
    cancel: {},
    resizable: { type: Boolean, reflect: true },
    aspectRatio: { type: Number, attribute: 'aspect-ratio' },
    keyboardMove: { type: Boolean, attribute: 'keyboard-move' },
    step: { type: Number },
    snap: { type: Boolean },
    zones: {},
    snapToWindows: { type: Boolean, attribute: 'snap-to-windows' },
    grid: { type: Number },
    snapDistance: { type: Number, attribute: 'snap-distance' },
    inertia: { type: Boolean },
    friction: { type: Number },
  };

  declare open: boolean;

  declare heading: string;

  declare subtitle: string;

  declare icon: string;

  declare x: string;

  declare y: string;

  declare width: string;

  declare height: string;

  declare minWidth: number;

  declare minHeight: number;

  declare maxWidth: number;

  declare maxHeight: number;

  declare modal: boolean;

  declare controlled: boolean;

  declare windowState: WarWindowState;

  /** `viewport` (default) or `parent`, the positioned container. */
  declare boundary: 'viewport' | 'parent';

  /** Pixels that must stay inside the area; unset keeps the whole window in. */
  declare keepVisible: number;

  declare noDrag: boolean;

  /** Custom rectangle, inside the area, that the window cannot leave. */
  declare limitArea: WarWindowArea | null;

  /** Selector of containers the window can be dragged into. */
  declare transferTo: string;

  /** Selector of the parts that drag; default is the title bar. */
  declare handle: string;

  /** Selector of parts that never drag. */
  declare cancel: string;

  declare resizable: boolean;

  declare aspectRatio: number;

  declare keyboardMove: boolean;

  declare step: number;

  declare snap: boolean;

  declare zones: string;

  declare snapToWindows: boolean;

  declare grid: number;

  declare snapDistance: number;

  declare inertia: boolean;

  /** Share of the release speed kept per frame, 0 to 1. */
  declare friction: number;

  constructor() {
    super();
    this.open = false;
    this.heading = '';
    this.subtitle = '';
    this.icon = '';
    this.x = '';
    this.y = '';
    this.width = '';
    this.height = '';
    this.minWidth = 160;
    this.minHeight = 80;
    this.maxWidth = Number.POSITIVE_INFINITY;
    this.maxHeight = Number.POSITIVE_INFINITY;
    this.modal = false;
    this.controlled = false;
    this.windowState = 'normal';
    this.boundary = 'viewport';
    this.keepVisible = Number.POSITIVE_INFINITY;
    this.noDrag = false;
    this.limitArea = null;
    this.transferTo = '';
    this.handle = '';
    this.cancel = 'button,input,select,textarea,a,[data-no-drag]';
    this.resizable = false;
    this.aspectRatio = 0;
    this.keyboardMove = false;
    this.step = 10;
    this.snap = false;
    this.zones = '';
    this.snapToWindows = false;
    this.grid = 0;
    this.snapDistance = 12;
    this.inertia = false;
    this.friction = 0.9;
  }
}
