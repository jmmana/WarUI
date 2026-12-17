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
    Object.assign(this, {
      deriveLayouts: true,
      deriveStrategy: 'scale',
      deriveFrom: null,
      stackBelow: '',
      stackOrder: 'reading',
      stackHeight: 0,
      hiddenPanelAccess: false,
      editable: false,
      locked: false,
      collisionMode: 'push',
      compact: 'none',
      handleVisibility: 'always',
      transitionDuration: 200,
      hysteresis: 0,
      panelSizeClasses: { sm: 0, md: 320, lg: 640 },
    });
  }

}
