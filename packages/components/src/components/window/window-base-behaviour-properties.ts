import { PRESETS } from './window-constants.js';
import { type WarWindowSize } from './window-geometry.js';
import { type WarWindowLayer } from './window-types.js';
import { type PropertyDeclarations } from 'lit';
import { WindowGeometryPropertiesBase } from './window-base-geometry-properties.js';

/** Declares the stacking, chrome, state and content properties of the window. */
export class WindowBehaviourPropertiesBase extends WindowGeometryPropertiesBase {
  static override properties: PropertyDeclarations = {
    scheduleFrame: { attribute: false },
    smooth: { type: Boolean },
    sizePresets: { attribute: false },
    persistKey: { attribute: 'persist-key' },
    layer: { reflect: true },
    alwaysOnTop: { type: Boolean, attribute: 'always-on-top', reflect: true },
    parentId: { attribute: 'parent' },
    singleton: {},
    group: { reflect: true },
    pinned: { type: Boolean, reflect: true },
    lazy: { type: Boolean },
    unload: { type: Boolean },
    dropTarget: { type: Boolean, attribute: 'drop-target' },
    buttons: {},
    closeOnEscape: { type: Boolean, attribute: 'close-on-escape' },
    label: {},
    frameless: { type: Boolean, reflect: true },
    opacity: { type: Number },
    backgroundBlur: { type: Number, attribute: 'background-blur' },
    density: { reflect: true },
    grips: { type: Boolean, reflect: true },
    animation: { reflect: true },
    busy: { type: Boolean, reflect: true },
    busyMessage: { attribute: 'busy-message' },
    badge: {},
    dirty: { type: Boolean, reflect: true },
    dirtyMessage: { attribute: 'dirty-message' },
    timeout: { type: Number },
    collapsed: { type: Boolean, reflect: true },
  };

  /** Hook that moves the window with inertia; replaceable in tests. */
  declare scheduleFrame: (frame: () => void) => void;

  declare smooth: boolean;

  declare sizePresets: Record<string, WarWindowSize>;

  declare persistKey: string;

  declare layer: WarWindowLayer;

  declare alwaysOnTop: boolean;

  declare parentId: string;

  declare singleton: string;

  declare group: string;

  declare pinned: boolean;

  declare lazy: boolean;

  declare unload: boolean;

  declare dropTarget: boolean;

  /** Space-separated list, in order: `minimize maximize fullscreen close`. */
  declare buttons: string;

  declare closeOnEscape: boolean;

  declare label: string;

  declare frameless: boolean;

  /** Background opacity, 0 to 1; the text stays opaque. */
  declare opacity: number;

  /** Backdrop blur in pixels, ignored where unsupported. */
  declare backgroundBlur: number;

  declare density: 'compact' | 'normal' | 'spacious';

  /** Draws visible resize grips. */
  declare grips: boolean;

  declare animation: 'none' | 'fade' | 'scale';

  declare busy: boolean;

  declare busyMessage: string;

  /** Text shown on the title bar and the taskbar entry. */
  declare badge: string;

  /** Unsaved data: closing asks for confirmation. */
  declare dirty: boolean;

  declare dirtyMessage: string;

  /** Milliseconds before a notification closes; pauses on hover and focus. */
  declare timeout: number;

  /** Shows only the title bar. */
  declare collapsed: boolean;

  constructor() {
    super();
    this.scheduleFrame = (frame) => void requestAnimationFrame(frame);
    this.smooth = false;
    this.sizePresets = PRESETS;
    this.persistKey = '';
    this.layer = 'normal';
    this.alwaysOnTop = false;
    this.parentId = '';
    this.singleton = '';
    this.group = '';
    this.pinned = false;
    this.lazy = false;
    this.unload = false;
    this.dropTarget = false;
    this.buttons = 'minimize maximize close';
    this.closeOnEscape = false;
    this.label = '';
    this.frameless = false;
    this.opacity = 1;
    this.backgroundBlur = 0;
    this.density = 'normal';
    this.grips = false;
    this.animation = 'none';
    this.busy = false;
    this.busyMessage = '';
    this.badge = '';
    this.dirty = false;
    this.dirtyMessage = '';
    this.timeout = 0;
    this.collapsed = false;
  }
}
