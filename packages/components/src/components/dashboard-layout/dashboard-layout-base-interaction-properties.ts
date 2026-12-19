import { WarKitElement } from '../../base/war-kit-element.js';
import type { DashboardItem } from './dashboard-layout-types.js';
import { DashboardLayoutBaseRender } from './dashboard-layout-base-render.js';

/** Tile class, steps, shortcuts, modality and token properties of the dashboard layout. */
export abstract class DashboardLayoutBaseInteractionProperties extends DashboardLayoutBaseRender {
  static override properties = {
    ...WarKitElement.properties,
    tileClass: { attribute: false },

    unstyled: { type: Boolean, reflect: true },

    editOverlay: { type: Boolean, attribute: 'edit-overlay' },

    moveStep: { type: Number, attribute: 'move-step' },

    resizeStep: { type: Number, attribute: 'resize-step' },

    acceleratorMultiplier: {
      type: Number,
      attribute: 'accelerator-multiplier',
    },

    editShortcut: { type: Boolean, attribute: 'edit-shortcut' },

    focusOnAdd: { type: Boolean, attribute: 'focus-on-add' },

    modality: { state: true },

    tokens: { type: Object },

    opened: { state: true },
  };


  declare tileClass:
    ((item: DashboardItem, state: Record<string, unknown>) => string) | null;

  declare unstyled: boolean;

  declare editOverlay: boolean;

  declare moveStep: number;

  declare resizeStep: number;

  declare acceleratorMultiplier: number;

  declare editShortcut: boolean;

  declare focusOnAdd: boolean;

  declare modality: 'keyboard' | 'pointer' | 'none';

  declare tokens: Record<string, string> | null;

  declare opened: string;

  constructor() {
    super();
    this.tileClass = null;
    this.unstyled = false;
    this.editOverlay = false;
    this.moveStep = 1;
    this.resizeStep = 1;
    this.acceleratorMultiplier = 4;
    this.editShortcut = true;
    this.focusOnAdd = false;
    this.modality = 'none';
    this.tokens = null;
    this.opened = '';
  }

}
