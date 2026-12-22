import { createLayerHandle } from './tooltip-placement.js';
import type { WarTooltipPoint } from './tooltip-geometry.js';
import type { Placement, Platform, VirtualElement } from '@floating-ui/dom';
import type { WarTooltip } from './war-tooltip.js';
import type { WarTooltipPositionDetail } from './tooltip-integration.js';
import { tooltipAppearanceTokens } from './tooltip-appearance.js';
import { TOOLTIP_TOKEN_NAMES } from './tooltip-tokens.js';

type Anchor = HTMLElement | VirtualElement;

export interface Bindings {
  natural: HTMLElement;
  anchor: () => Anchor | undefined;
  visible: () => boolean;
  missing: () => void;
  dismiss: () => boolean;
  scroll: (event: Event) => void;
  enter: (event: PointerEvent) => void;
  leave: (event: PointerEvent) => void;
  positioned: (detail: WarTooltipPositionDetail) => void;
}

export const physicalPlatform = { isRTL: () => false } as unknown as Platform;

/** Completes the physical platform with the loaded library's platform. */
export function applyPhysicalPlatform(platform: Platform): Platform {
  return Object.assign(physicalPlatform, platform, { isRTL: () => false });
}

export const tokens = [
  ...tooltipAppearanceTokens,
  ...TOOLTIP_TOKEN_NAMES,
  '--war-tooltip-background',
  '--war-tooltip-color',
  '--war-tooltip-max-width',
  '--war-color-on-surface',
  '--war-color-surface',
  '--war-z-tooltip',
  '--war-font-family',
  '--war-font-size-sm',
  '--war-line-height-normal',
  '--war-space-xs',
  '--war-space-sm',
  '--war-radius-sm',
];

/** Holds the bindings, the popover state and the pointer tracking of the tooltip position. */
export class TooltipPositionStateBase {
  protected bindings?: Bindings;

  protected portal?: {
    host: HTMLElement;
    panel: HTMLElement;
    destination: HTMLElement;
    body: HTMLElement;
    appearance: HTMLElement;
  };

  protected popover = false;

  protected cleanup?: () => void;

  protected revision = 0;

  protected layer?: ReturnType<typeof createLayerHandle>;

  protected layerPanel?: HTMLElement;

  protected update?: () => void;

  protected animation?: Animation;

  protected cursor?: WarTooltipPoint;

  protected goal?: WarTooltipPoint;

  protected frame?: number;

  protected locked?: Placement;

  constructor(protected readonly host: WarTooltip) {}

  get panel(): HTMLElement | undefined {
    return this.portal?.panel ?? this.bindings?.natural;
  }

  refresh(): void {
    this.update?.();
  }
}
