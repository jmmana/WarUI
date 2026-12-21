import type { PropertyDeclarations } from 'lit';


import { parseRules } from './placement.js';

import { enabledAttribute } from './back-to-top-constants.js';

import { BackToTopPropertiesPlacement } from './back-to-top-properties-placement.js';

/** Declares the first group of properties of the war component: BackToTopPropertiesBehavior. */
export abstract class BackToTopPropertiesBehavior extends BackToTopPropertiesPlacement {
  static override properties: PropertyDeclarations = {
    restoreScroll: { attribute: 'restore-scroll' },
    scrollDirection: { attribute: 'scroll-direction', reflect: true },
    dynamicHeight: { attribute: 'dynamic-height' },
    position: { reflect: true },
    offset: { type: Number },
    avoid: {},
    mode: { reflect: true },
    icon: { reflect: true },
    showLabel: { type: Boolean, attribute: 'show-label', reflect: true },
    expandOnHover: {
      type: Boolean,
      attribute: 'expand-on-hover',
      reflect: true,
    },
    progress: { type: Boolean, reflect: true },
    showPercent: { type: Boolean, attribute: 'show-percent' },
    announceMilestones: {
      attribute: 'announce-milestones',
      converter: { fromAttribute: (value: string | null) => value !== 'false' },
    },
    safeArea: {
      attribute: 'safe-area',
      converter: { fromAttribute: (value: string | null) => value !== 'false' },
    },
    zIndex: { type: Number, attribute: 'z-index' },
    elevation: { type: Number, reflect: true },
    responsive: {
      converter: {
        fromAttribute: (value: string | null) => parseRules(value),
      },
    },
    label: { reflect: true },
    tone: { reflect: true },
    appearance: { reflect: true },
    size: { reflect: true },
    shape: { reflect: true },
    tooltip: {},
    tooltipDelayMs: { type: Number, attribute: 'tooltip-delay-ms' },
    badge: { type: Number },
    badgeTarget: { attribute: 'badge-target' },
    sections: {},
    confirm: { converter: enabledAttribute, reflect: true },
  };
  declare position:
    | 'bottom-end'
    | 'bottom-start'
    | 'top-end'
    | 'top-start'
    | 'bottom'
    | 'top'
    | 'start'
    | 'end';
  declare offset: number | undefined;
  declare avoid: string | undefined;
  declare mode: 'fixed' | 'inline';
  declare icon: 'arrow' | 'chevron' | 'none';
  declare showLabel: boolean;
  declare expandOnHover: boolean;
  declare progress: boolean;
  declare showPercent: boolean;
  declare announceMilestones: boolean;
  declare safeArea: boolean;
  declare zIndex: number | undefined;
  declare elevation: number;
  declare responsive:
    | Array<{
        minWidth?: number;
        maxWidth?: number;
        size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
        position?:
          | 'bottom-end'
          | 'bottom-start'
          | 'top-end'
          | 'top-start'
          | 'bottom'
          | 'top'
          | 'start'
          | 'end';
        hidden?: boolean;
      }>
    | string
    | undefined;
  declare restoreScroll: 'auto' | 'off';
  declare scrollDirection: 'up' | 'down';
  declare dynamicHeight: 'fixed' | 'follow';
  declare label: string;
  declare tone:
    | 'primary'
    | 'neutral'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | undefined;
  declare appearance: 'filled' | 'outlined' | 'soft' | undefined;
  declare size: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  declare shape: 'circle' | 'rounded' | 'square' | 'pill';
  declare tooltip: string | undefined;
  declare tooltipDelayMs: number;
  declare badge: number;
  declare badgeTarget: string | undefined;
  declare sections: string | undefined;
  declare confirm: boolean;
  constructor() {
    super();
    this.restoreScroll = 'auto';
    this.scrollDirection = 'up';
    this.dynamicHeight = 'fixed';
    this.label = '';
    this.size = 'md';
    this.shape = 'circle';
    this.tooltipDelayMs = 500;
    this.badge = 0;
    this.confirm = false;
    this.position = 'bottom-end';
    this.mode = 'fixed';
    this.icon = 'arrow';
    this.showLabel = false;
    this.expandOnHover = false;
    this.progress = false;
    this.showPercent = false;
    this.announceMilestones = true;
    this.safeArea = true;
    this.elevation = 0;
  }
}
