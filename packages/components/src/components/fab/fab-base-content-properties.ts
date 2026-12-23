import type { PropertyDeclarations } from 'lit';
import { DEFAULT_ELEVATION, DEFAULT_BADGE_MAX, DEFAULT_TOOLTIP_DELAY_MS, DEFAULT_STAGGER_MS } from './fab-constants.js';
import { FabBehaviorPropertiesBase } from './fab-base-behavior-properties.js';

/** Declares the icon, size, color, elevation, trigger and mode properties of the FAB. */
export class FabContentPropertiesBase extends FabBehaviorPropertiesBase {
  static override properties: PropertyDeclarations = {
    icon: { reflect: true },
    label: { reflect: true },
    extended: { type: Boolean, reflect: true },
    size: { reflect: true },
    sizePx: { type: Number, attribute: 'size-px' },
    shape: { reflect: true },
    color: { reflect: true },
    tone: { reflect: true },
    appearance: { reflect: true },
    elevation: { type: Number },
    loading: { type: Boolean, reflect: true },
    badge: { reflect: true },
    badgeMax: { type: Number, attribute: 'badge-max' },
    badgeLabel: { attribute: 'badge-label' },
    progress: {
      converter: {
        fromAttribute: (value: string | null) =>
          value === null || value.trim() === '' ? undefined : Number(value),
      },
    },
    indeterminate: { type: Boolean, reflect: true },
    tooltip: {},
    tooltipDelay: { type: Number, attribute: 'tooltip-delay' },
    tooltipPlacement: { attribute: 'tooltip-placement' },
    activeIcon: { attribute: 'active-icon' },
    active: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    softDisabled: { type: Boolean, attribute: 'soft-disabled', reflect: true },
    href: { reflect: true },
    target: { reflect: true },
    rel: { reflect: true },
    open: { type: Boolean, reflect: true },
    controlled: { type: Boolean, reflect: true },
    actions: { attribute: false },
    dialDirection: { attribute: 'dial-direction', reflect: true },
    trigger: {},
    showLabels: { attribute: 'show-labels' },
    stagger: { type: Number },
    backdrop: { type: Boolean, reflect: true },
    menu: { type: Boolean, reflect: true },
    layout: { reflect: true },
    angle: { type: Number },
    arc: { type: Number },
    radius: { type: Number },
    closeOnSelect: {
      attribute: 'close-on-select',
      converter: { fromAttribute: (value: string | null) => value !== 'false' },
    },
    position: {},
    offset: {},
    mode: {},
    hideOnScroll: { type: Boolean, attribute: 'hide-on-scroll' },
  };

  declare icon: string;

  declare label: string;

  declare extended: boolean;

  declare size: 'sm' | 'md' | 'lg';

  declare sizePx: number | undefined;

  declare shape: 'circle' | 'rounded' | 'square' | 'pill';

  declare color: 'primary' | 'secondary' | 'surface' | 'tonal';

  declare tone:
    | 'primary'
    | 'neutral'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | undefined;

  declare appearance: 'filled' | 'outlined' | 'soft' | undefined;

  declare elevation: number;

  declare loading: boolean;

  declare badge: string | undefined;

  declare badgeMax: number;

  declare badgeLabel: string;

  declare progress: number | undefined;

  declare indeterminate: boolean;

  declare tooltip: string | undefined;

  declare tooltipDelay: number;

  declare tooltipPlacement: 'top' | 'bottom' | 'start' | 'end';

  declare activeIcon: string;

  declare active: boolean;

  declare disabled: boolean;

  declare softDisabled: boolean;

  declare href: string | undefined;

  declare target: string | undefined;

  declare rel: string | undefined;

  declare open: boolean;

  declare controlled: boolean;

  declare actions: readonly object[] | undefined;

  declare dialDirection:
    'up' | 'down' | 'left' | 'right' | 'start' | 'end' | 'auto';

  declare trigger: string;

  declare showLabels: string;

  declare stagger: number;

  declare backdrop: boolean;

  declare menu: boolean;

  declare layout: 'linear' | 'radial';

  declare angle: number | undefined;

  declare arc: number;

  declare radius: number | undefined;

  declare closeOnSelect: boolean;

  declare position:
    | 'top-start'
    | 'top'
    | 'top-end'
    | 'start'
    | 'end'
    | 'bottom-start'
    | 'bottom'
    | 'bottom-end'
    | undefined;

  declare offset: string | number | undefined;

  declare mode: 'fixed' | 'anchored';

  declare hideOnScroll: boolean;

  constructor() {
    super();
    this.icon = '';
    this.label = '';
    this.extended = false;
    this.size = 'md';
    this.shape = 'circle';
    this.color = 'primary';
    this.elevation = DEFAULT_ELEVATION;
    this.loading = false;
    this.badgeMax = DEFAULT_BADGE_MAX;
    this.badgeLabel = '';
    this.indeterminate = false;
    this.tooltipDelay = DEFAULT_TOOLTIP_DELAY_MS;
    this.tooltipPlacement = 'top';
    this.activeIcon = '';
    this.active = false;
    this.disabled = false;
    this.softDisabled = false;
    this.open = false;
    this.controlled = false;
    this.dialDirection = 'up';
    this.trigger = 'click';
    this.showLabels = 'always';
    this.stagger = DEFAULT_STAGGER_MS;
    this.backdrop = false;
    this.menu = false;
    this.layout = 'linear';
    this.arc = 90;
    this.closeOnSelect = true;
    this.mode = 'fixed';
    this.hideOnScroll = false;
  }
}
