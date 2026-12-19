import { SheetBaseApi } from './sheet-base-api.js';
import type { WarBottomSheetSnapPoint } from './sheet-geometry.js';
import type { WarBottomSheetProfile } from './sheet-types.js';
import { onByDefault } from './sheet-constants.js';
import { height } from './sheet-api.js';
import { points } from './sheet-layout.js';
import { dismiss } from './sheet-focus.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de apertura, detents, modalidad, cierre y accesibilidad de `WarBottomSheet`. */
export class SheetBaseSessionProperties extends SheetBaseApi {
  static override properties: PropertyDeclarations = {
    open: { type: Boolean, reflect: true },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    controlled: { type: Boolean, reflect: true },
    modal: { converter: onByDefault, reflect: true },
    contained: { type: Boolean, reflect: true },
    dismissible: { converter: onByDefault },
    closeOnEscape: { converter: onByDefault, attribute: 'close-on-escape' },
    closeOnBackdrop: { converter: onByDefault, attribute: 'close-on-backdrop' },
    closeButton: { converter: onByDefault, attribute: 'close-button' },
    closeButtonPosition: { attribute: 'close-button-position' },
    historyDismiss: { type: Boolean, attribute: 'history-dismiss' },
    heading: {},
    description: {},
    label: {},
    snapPoints: { attribute: 'snap-points' },
    snapPoint: { attribute: 'snap-point', reflect: true },
    defaultSnapPoint: { attribute: 'default-snap-point' },
    controlledSnap: { type: Boolean, attribute: 'controlled-snap' },
    snapPointLabels: { attribute: false },
    profiles: { attribute: false },
    minHeight: { type: Number, attribute: 'min-height' },
    maxHeight: { type: Number, attribute: 'max-height' },
    topClearance: { type: Number, attribute: 'top-clearance' },
    bottomOffset: { type: Number, attribute: 'bottom-offset' },
    safeArea: { converter: onByDefault, attribute: 'safe-area' },
    desktopMaxWidth: { attribute: 'desktop-max-width' },
    minWidth: { attribute: 'min-width' },
    align: { reflect: true },
    swipeable: { converter: onByDefault },
    distanceThreshold: { type: Number, attribute: 'distance-threshold' },
    velocityThreshold: { type: Number, attribute: 'velocity-threshold' },
  };

  declare open: boolean;

  declare defaultOpen: boolean;

  declare controlled: boolean;

  declare modal: boolean;

  declare contained: boolean;

  declare dismissible: boolean;

  declare closeOnEscape: boolean;

  declare closeOnBackdrop: boolean;

  declare closeButton: boolean;

  declare closeButtonPosition: 'end' | 'start';

  declare historyDismiss: boolean;

  declare heading: string;

  declare description: string;

  declare label: string;

  declare snapPoints: string | WarBottomSheetSnapPoint[];

  declare snapPoint: string;

  declare defaultSnapPoint: string;

  declare controlledSnap: boolean;

  declare snapPointLabels: string[];

  declare profiles: WarBottomSheetProfile[];

  declare minHeight: number;

  declare maxHeight: number;

  declare topClearance: number;

  declare bottomOffset: number;

  declare safeArea: boolean;

  declare desktopMaxWidth: string;

  declare minWidth: string;

  declare align: 'start' | 'center' | 'end';

  declare swipeable: boolean;

  declare distanceThreshold: number;

  declare velocityThreshold: number;

  constructor() {
    super();
    this.open = false;
    this.defaultOpen = false;
    this.controlled = false;
    this.modal = true;
    this.contained = false;
    this.dismissible = true;
    this.closeOnEscape = true;
    this.closeOnBackdrop = true;
    this.closeButton = true;
    this.closeButtonPosition = 'end';
    this.historyDismiss = false;
    this.heading = '';
    this.description = '';
    this.label = '';
    this.snapPoints = '';
    this.snapPoint = '';
    this.defaultSnapPoint = '';
    this.controlledSnap = false;
    this.snapPointLabels = [];
    this.profiles = [];
    this.minHeight = 0;
    this.maxHeight = 0;
    this.topClearance = 0;
    this.bottomOffset = 0;
    this.safeArea = true;
    this.desktopMaxWidth = '';
    this.minWidth = '';
    this.align = 'center';
    this.swipeable = true;
    this.distanceThreshold = 0.5;
    this.velocityThreshold = 0.5;
  }
}
