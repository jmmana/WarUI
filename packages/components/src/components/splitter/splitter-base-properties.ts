import { SplitterBaseApi } from './splitter-base-api.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import type { WarSplitterPane } from './splitter-model.js';
import type { WarSplitterOrientation, WarSplitterBreakpoint, WarSplitterPreset } from './splitter-types.js';
import { drawer, reset, equalize } from './splitter-layout.js';
import { collapse } from './splitter-actions.js';
import { floating, float } from './splitter-docking.js';
import { locked } from './splitter-drag.js';
import { pane } from './splitter-pane-render.js';

/** Tabla de propiedades reactivas, declaraciones y valores iniciales de `WarSplitter`. */
export class SplitterBaseProperties extends SplitterBaseApi {
  static override properties = {
    ...SplitterBaseApi.properties,
    ...WarKitElement.properties,
    panes: { type: Array },
    orientation: { reflect: true },
    sizes: { type: Array },
    defaultSizes: { type: Array, attribute: 'default-sizes' },
    controlled: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
    lockedDividers: { type: Array, attribute: 'locked-dividers' },
    resizeMode: { attribute: 'resize-mode' },
    distribution: {},
    step: { type: Number },
    dblclickAction: { attribute: 'dblclick-action' },
    snapPoints: { type: Array, attribute: 'snap-points' },
    snapRange: { type: Number, attribute: 'snap-range' },
    collapseThreshold: { type: Number, attribute: 'collapse-threshold' },
    collapseButtons: { type: Boolean, attribute: 'collapse-buttons' },
    grip: {},
    gripText: { attribute: 'grip-text' },
    presets: { type: Array },
    rearrange: { type: Boolean },
    dockable: { type: Boolean },
    floatable: { type: Boolean },
    link: {},
    breakpoints: { type: Object },
    stackBelow: { type: Number, attribute: 'stack-below' },
    collapseBelow: { type: Number, attribute: 'collapse-below' },
    drawerBelow: { type: Number, attribute: 'drawer-below' },
    safeAreas: { type: Boolean, attribute: 'safe-areas', reflect: true },
    keyboardAvoidance: {
      type: Boolean,
      attribute: 'keyboard-avoidance',
      reflect: true,
    },
    safeAreaOffset: { type: Number, attribute: 'safe-area-offset' },
    showSize: { type: Boolean, attribute: 'show-size' },
    floated: { state: true },
  };

  declare panes: WarSplitterPane[];

  declare orientation: WarSplitterOrientation;

  declare sizes: string[];

  declare defaultSizes: string[];

  declare controlled: boolean;

  declare disabled: boolean;

  declare lockedDividers: number[];

  declare resizeMode: 'live' | 'deferred';

  declare distribution: 'push' | 'neighbors' | 'proportional';

  declare step: number;

  declare dblclickAction: 'reset' | 'collapse' | 'equalize' | 'none';

  declare snapPoints: (string | number)[];

  declare snapRange: number;

  declare collapseThreshold: number;

  declare collapseButtons: boolean;

  declare grip: 'dots' | 'lines' | 'none';

  declare gripText: string;

  declare presets: WarSplitterPreset[];

  declare rearrange: boolean;

  /** Dropping a pane on another one docks it: edges split, the middle tabs. */
  declare dockable: boolean;

  /** Panes get a button that detaches them into a floating window. */
  declare floatable: boolean;

  declare link: string;

  declare breakpoints: Record<string, WarSplitterBreakpoint> | null;

  declare stackBelow: number;

  declare collapseBelow: number;

  declare drawerBelow: number;

  declare safeAreas: boolean;

  /** Keeps panes above the on-screen keyboard, from `visualViewport`. */
  declare keyboardAvoidance: boolean;

  /** Extra space in pixels kept free at the top and bottom, on top of the safe areas. */
  declare safeAreaOffset: number;

  declare showSize: boolean;

  /** Set by the first `float()`, which loads the floating feature. */
  declare floated: boolean;

  constructor() {
    super();
    this.panes = [];
    this.orientation = 'horizontal';
    this.sizes = [];
    this.defaultSizes = [];
    this.controlled = false;
    this.disabled = false;
    this.lockedDividers = [];
    this.resizeMode = 'live';
    this.distribution = 'push';
    this.step = 10;
    this.dblclickAction = 'reset';
    this.snapPoints = [];
    this.snapRange = 12;
    this.collapseThreshold = 0;
    this.collapseButtons = false;
    this.grip = 'dots';
    this.gripText = '';
    this.presets = [];
    this.rearrange = false;
    this.dockable = false;
    this.floatable = false;
    this.link = '';
    this.breakpoints = null;
    this.stackBelow = 0;
    this.collapseBelow = 0;
    this.drawerBelow = 0;
    this.safeAreas = false;
    this.keyboardAvoidance = false;
    this.safeAreaOffset = 0;
    this.showSize = false;
    this.floated = false;
  }
}
