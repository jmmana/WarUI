import type { PropertyDeclarations } from 'lit';

import { html } from 'lit';

import { type WarAccordionSlotRenderer } from './war-accordion-item.js';

import type {
  WarAccordionExpandMode,
  WarAccordionOverflowPolicy,
  WarAccordionModeChangeStrategy,
  WarAccordionData,
} from './accordion-list-types.js';
import { WarAccordionSearchProps } from './accordion-list-props-search.js';

/** Expansion, data fields, appearance, mounting and motion properties. */
export abstract class WarAccordionContentProps extends WarAccordionSearchProps {
  static override properties: PropertyDeclarations = {
    expandMode: { type: String, attribute: 'expand-mode' },
    collapsible: {
      converter: (value: string | null) => value !== 'false',
    },
    expanded: { type: Array },
    value: {
      attribute: 'value',
      converter: (v: string | null) =>
        v === null ? undefined : v.split(',').filter(Boolean),
    },
    disabledItems: { attribute: false },
    renderHeader: { attribute: false },
    renderIndicator: { attribute: false },
    defaultValue: {
      attribute: 'default-value',
      converter: (v: string | null) =>
        v === null ? undefined : v.split(',').filter(Boolean),
    },
    defaultExpanded: { type: Array, attribute: 'default-expanded' },
    maxExpanded: { type: Number, attribute: 'max-expanded' },
    overflowPolicy: { type: String, attribute: 'overflow-policy' },
    modeChangeStrategy: { type: String, attribute: 'mode-change-strategy' },
    items: { type: Array },
    headerField: { type: String, attribute: 'header-field' },
    subtitleField: { type: String, attribute: 'subtitle-field' },
    contentField: { type: String, attribute: 'content-field' },
    footerField: { type: String, attribute: 'footer-field' },
    expandedField: { type: String, attribute: 'expanded-field' },
    emptyText: { type: String, attribute: 'empty-text' },
    variant: { type: String, reflect: true },
    density: { type: String, reflect: true },
    elevation: { type: String, reflect: true },
    unstyled: { type: Boolean, reflect: true },
    duration: { type: Number },
    collapseDuration: { type: Number, attribute: 'collapse-duration' },
    easing: { type: String },
    fade: { type: Boolean },
    childrenField: { type: String, attribute: 'children-field' },
    contentRendering: { type: String, attribute: 'content-rendering' },
    keepAlive: { type: Boolean, attribute: 'keep-alive' },
    keepAliveInclude: { attribute: false },
    keepAliveExclude: { attribute: false },
    deferMount: { type: String, attribute: 'defer-mount' },
    deferMountTimeout: { type: Number, attribute: 'defer-mount-timeout' },
    prefetchOn: { attribute: false },
    prefetchDelay: { type: Number, attribute: 'prefetch-delay' },
    animationStrategy: { type: String, attribute: 'animation-strategy' },
    scrollAnchoring: { type: Boolean, attribute: 'scroll-anchoring' },
    scrollIntoViewOnExpand: {
      type: Boolean,
      attribute: 'scroll-into-view-on-expand',
    },
    measureStrategy: { type: String, attribute: 'measure-strategy' },
    heightTransition: { type: String, attribute: 'height-transition' },
  };

  /** `single` closes the open item when another one opens. */
  declare expandMode: WarAccordionExpandMode;
  /** `collapsible="false"` keeps at least one item open. */
  declare collapsible: boolean;
  /** Controlled state: when set, only this array changes what is open. */
  declare expanded?: string[];
  /** Open values; a string in single mode, an array in multiple mode. Setting it makes the accordion controlled. */
  declare value?: string | string[] | null;
  declare defaultValue?: string | string[];
  /** Values of items that cannot be toggled; mirrors a v-model:disabledItems style named model. */
  declare disabledItems: string[];
  declare renderHeader?: WarAccordionSlotRenderer;
  declare renderIndicator?: WarAccordionSlotRenderer;
  /** Values opened on first render. */
  declare defaultExpanded: string[];
  /** Maximum open items in multiple mode; 0 means no limit. */
  declare maxExpanded: number;
  declare overflowPolicy: WarAccordionOverflowPolicy;
  declare modeChangeStrategy: WarAccordionModeChangeStrategy;
  /** Data-driven items, rendered after the markup items. */
  declare items?: ReadonlyArray<WarAccordionData | null>;
  declare headerField: string;
  declare subtitleField: string;
  declare contentField: string;
  declare footerField: string;
  declare expandedField: string;
  /** Message shown while there are no items. */
  declare emptyText: string;
  /** `bordered`, `separated`, `flush` or `ghost`; unset keeps the default rules. */
  declare variant: string;
  declare density: 'compact' | 'comfortable' | 'spacious' | '';
  /** Shadow level `1` to `3`. */
  declare elevation: string;
  /** Removes borders and padding so you can style the parts yourself. */
  declare unstyled: boolean;
  /** Open transition in ms; 0 turns animation off. */
  declare duration: number;
  /** Close transition in ms when it differs from `duration`. */
  declare collapseDuration?: number;
  declare easing: string;
  /** Fades the panel in and out while it changes height. */
  declare fade: boolean;
  /** Data field holding nested items. */
  declare childrenField: string;
  declare contentRendering?: 'eager' | 'lazy' | 'lazy-unmount';
  declare keepAlive: boolean;
  declare keepAliveInclude: string[];
  declare keepAliveExclude: string[];
  declare deferMount: 'none' | 'idle' | 'visible' | 'delay';
  declare deferMountTimeout: number;
  declare prefetchOn: ('hover' | 'focus' | 'touchstart')[];
  declare prefetchDelay: number;
  declare animationStrategy: 'height' | 'compositor';
  declare scrollAnchoring: boolean;
  declare scrollIntoViewOnExpand: boolean;
  declare measureStrategy: 'resize-observer' | 'once';
  declare heightTransition: 'auto-animate' | 'instant';

  constructor() {
    super();
    this.disabledItems = [];
    this.expandMode = 'single';
    this.collapsible = true;
    this.defaultExpanded = [];
    this.maxExpanded = 0;
    this.overflowPolicy = 'close-oldest';
    this.modeChangeStrategy = 'keep-first';
    this.headerField = 'header';
    this.subtitleField = 'subtitle';
    this.contentField = 'content';
    this.footerField = 'footer';
    this.expandedField = 'expanded';
    this.emptyText = 'No items';
    this.variant = '';
    this.density = '';
    this.elevation = '';
    this.unstyled = false;
    this.duration = 200;
    this.easing = 'ease';
    this.fade = false;
    this.childrenField = 'children';
    this.contentRendering = undefined;
    this.keepAlive = false;
    this.keepAliveInclude = [];
    this.keepAliveExclude = [];
    this.deferMount = 'none';
    this.deferMountTimeout = 100;
    this.prefetchOn = [];
    this.prefetchDelay = 100;
    this.animationStrategy = 'height';
    this.scrollAnchoring = true;
    this.scrollIntoViewOnExpand = false;
    this.measureStrategy = 'resize-observer';
    this.heightTransition = 'auto-animate';
  }
}
