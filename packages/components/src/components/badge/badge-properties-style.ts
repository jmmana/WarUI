import type { PropertyDeclarations } from 'lit';


import type * as Flip from './features/flip.js';
import type * as Clear from './features/clear.js';
import type * as Aggregate from './features/aggregate.js';
import { type WarAppearance } from '../../base/variants.js';
import { type WarBadgeDensity, type WarBadgeTheme } from './badge-theme.js';

import { DEFAULT_PULSE_COUNT } from './badge-constants.js';
import { type WarBadgeVariant, type WarBadgeShape, type WarBadgeStatus, type WarBadgeRibbon, type WarBadgeRibbonStyle, type WarBadgePlacement, type WarBadgeOverlap, type WarBadgeHost } from './badge-types.js';

import { BadgeBaseRender } from './badge-base-render.js';

/** Declares the first group of properties of the war component: BadgePropertiesStyle. */
export abstract class BadgePropertiesStyle extends BadgeBaseRender {
  static override properties: PropertyDeclarations = {
    variant: { reflect: true },
    size: { reflect: true },
    appearance: { reflect: true },
    shape: { reflect: true },
    status: { reflect: true },
    pulse: { type: Boolean, reflect: true },
    pulseCount: { type: Number, attribute: 'pulse-count', reflect: true },
    ring: { type: Boolean, reflect: true },
    ringColor: { attribute: 'ring-color', reflect: true },
    color: { reflect: true },
    foreground: { reflect: true },
    elevation: { type: Number, reflect: true },
    icon: { reflect: true },
    text: { reflect: true },
    ribbon: { reflect: true },
    ribbonStyle: { attribute: 'ribbon-style', reflect: true },
    placement: { reflect: true },
    overlap: { reflect: true },
    standalone: { type: Boolean, reflect: true },
    host: { reflect: true },
    bordered: { type: Boolean, reflect: true },
    inline: { type: Boolean, reflect: true },
    offsetX: { attribute: 'offset-x', reflect: true },
    offsetY: { attribute: 'offset-y', reflect: true },
    autoFlip: { type: Boolean, attribute: 'auto-flip', reflect: true },
    secondary: { type: Boolean, reflect: true },
    zIndex: { type: Number, attribute: 'z-index', reflect: true },
    clip: { type: Boolean, reflect: true },
    fixed: { reflect: true },
    label: { reflect: true },
    live: { type: Boolean, reflect: true },
    theme: { reflect: true },
    density: { reflect: true },
    selected: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    href: { reflect: true },
    target: { reflect: true },
    rel: { reflect: true },
    clickable: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
  };
  declare variant: WarBadgeVariant;
  declare size: string | number;
  declare appearance: WarAppearance;
  declare shape: WarBadgeShape;
  declare status: WarBadgeStatus | undefined;
  declare pulse: boolean;
  declare pulseCount: number;
  declare ring: boolean;
  declare ringColor: string | undefined;
  declare color: string | undefined;
  declare foreground: string | undefined;
  declare elevation: number;
  declare icon: string;
  declare text: string;
  declare ribbon: WarBadgeRibbon | undefined;
  declare ribbonStyle: WarBadgeRibbonStyle;
  declare placement: WarBadgePlacement | undefined;
  declare overlap: WarBadgeOverlap;
  declare standalone: boolean;
  declare host: WarBadgeHost;
  declare bordered: boolean;
  declare inline: boolean;
  declare offsetX: string | number | undefined;
  declare offsetY: string | number | undefined;
  declare autoFlip: boolean;
  declare secondary: boolean;
  declare zIndex: number | undefined;
  declare clip: boolean;
  declare fixed: WarBadgePlacement | undefined;
  declare label: string;
  declare live: boolean;
  declare theme: WarBadgeTheme | undefined;
  declare density: WarBadgeDensity | undefined;
  declare selected: boolean;
  declare loading: boolean;
  declare href: string | undefined;
  declare target: string | undefined;
  declare rel: string | undefined;
  declare clickable: boolean;
  declare disabled: boolean;
  constructor() {
    super();
    this.variant = 'neutral';
    this.size = 'md';
    this.appearance = 'filled';
    this.shape = 'pill';
    this.pulse = false;
    this.pulseCount = DEFAULT_PULSE_COUNT;
    this.ring = false;
    this.elevation = 0;
    this.icon = '';
    this.text = '';
    this.ribbonStyle = 'ribbon';
    this.overlap = 'rectangular';
    this.standalone = false;
    this.host = 'interactive';
    this.bordered = false;
    this.inline = false;
    this.autoFlip = false;
    this.secondary = false;
    this.clip = false;
    this.label = '';
    this.live = false;
    this.clickable = false;
    this.disabled = false;
    this.selected = false;
    this.loading = false;
  }
}
