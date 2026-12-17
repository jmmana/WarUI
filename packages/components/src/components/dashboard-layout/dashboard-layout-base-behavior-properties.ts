import type { WarDashboardReflowStrategy } from './dashboard-layout-types.js';
import { DashboardLayoutBaseInteractionProperties } from './dashboard-layout-base-interaction-properties.js';

/** Derived layout, stacking, editing, collision and handle properties of the dashboard layout. */
export abstract class DashboardLayoutBaseBehaviorProperties extends DashboardLayoutBaseInteractionProperties {
  static override properties = {
    ...DashboardLayoutBaseInteractionProperties.properties,
    deriveLayouts: { type: Boolean, attribute: 'derive-layouts' },

    deriveStrategy: { type: Object, attribute: 'derive-strategy' },

    deriveFrom: { type: Object, attribute: 'derive-from' },

    stackBelow: { attribute: 'stack-below' },

    stackOrder: { attribute: 'stack-order' },

    stackHeight: { type: Number, attribute: 'stack-height' },

    hiddenPanelAccess: { type: Boolean, attribute: 'hidden-panel-access' },

    editable: { type: Boolean, reflect: true },

    locked: { type: Boolean, reflect: true },

    collisionMode: { attribute: 'collision-mode' },

    compact: {},

    handleVisibility: { attribute: 'handle-visibility', reflect: true },

    transitionDuration: { type: Number, attribute: 'transition-duration' },

    hysteresis: { type: Number },

    panelSizeClasses: { type: Object },
  };


  declare deriveLayouts: boolean;

  declare deriveStrategy: WarDashboardReflowStrategy | Record<string, WarDashboardReflowStrategy>;

  declare deriveFrom: Record<string, string> | null;

  declare stackBelow: string;

  declare stackOrder: 'reading' | 'priority' | 'id';

  declare stackHeight: number;

  declare hiddenPanelAccess: boolean;

  declare editable: boolean;

  declare locked: boolean;

  declare collisionMode: 'push' | 'block';

  declare compact: 'vertical' | 'none';

  declare handleVisibility: 'always' | 'hover' | 'focus' | 'never';

  declare transitionDuration: number;

  declare hysteresis: number;

  declare panelSizeClasses: Record<string, number>;

  constructor() {
    super();
    this.deriveLayouts = true;
    this.deriveStrategy = 'scale';
    this.deriveFrom = null;
    this.stackBelow = '';
    this.stackOrder = 'reading';
    this.stackHeight = 0;
    this.hiddenPanelAccess = false;
    this.editable = false;
    this.locked = false;
    this.collisionMode = 'push';
    this.compact = 'none';
    this.handleVisibility = 'always';
    this.transitionDuration = 200;
    this.hysteresis = 0;
    this.panelSizeClasses = { sm: 0, md: 320, lg: 640 };
  }

}
