import type { PropertyDeclarations } from 'lit';

import { html } from 'lit';

import { WarElement } from '../../base/war-element.js';

import type {
  WarAccordionTriggerZone,
  WarAccordionItemMount,
  WarAccordionLoadState,
} from './accordion-item-types.js';

/** Content, loading and animation properties of an accordion item. */
export abstract class WarAccordionItemContentProps extends WarElement {
  static override properties: PropertyDeclarations = {
    toggleIgnoreSelector: { type: String, attribute: 'toggle-ignore-selector' },
    triggerZone: { type: String, attribute: 'trigger-zone' },
    hoverDelay: { type: Number, attribute: 'hover-delay' },
    duration: { type: Number },
    easing: { type: String },
    accent: { type: String, reflect: true },
    ready: { type: Boolean, reflect: true },
    mount: { type: String },
    animationStrategy: {
      type: String,
      attribute: 'animation-strategy',
      reflect: true,
    },
    contentRendering: { type: String, attribute: 'content-rendering' },
    contentHtml: { attribute: 'content-html' },
    loadingDelay: { type: Number, attribute: 'loading-delay' },
    pending: { type: Boolean, reflect: true },
    loadState: { state: true },
    loaded: { state: true },
    spinnerVisible: { state: true },
  };

  /** `indicator` makes only the indicator button toggle the item. */
  declare toggleIgnoreSelector: string;
  declare triggerZone: WarAccordionTriggerZone;
  /** Milliseconds a mouse must rest on the header in hover mode. */
  declare hoverDelay: number;
  /** Transition duration in ms for this item; overrides the accordion. */
  declare duration?: number;
  /** CSS easing for this item; overrides the accordion. */
  declare easing?: string;
  /** Status color of the item: `info`, `success`, `warning` or `danger`. */
  declare accent: string;
  /** Set after the first frame; transitions stay off until then. */
  declare ready: boolean;
  /**
   * `eager` renders the panel up front, `lazy` on the first open and keeps it,
   * `unmount` removes it again when the item closes.
   */
  declare mount: WarAccordionItemMount;
  declare animationStrategy: 'height' | 'compositor';
  declare contentRendering?: 'eager' | 'lazy' | 'lazy-unmount';
  /** Untrusted HTML shown in the panel after sanitizing. */
  declare contentHtml: string;
  /** Milliseconds to wait before the loading spinner appears. */
  declare loadingDelay: number;
  /** Set while an asynchronous guard decides on a toggle. */
  declare pending: boolean;
  declare loadState: WarAccordionLoadState;
  declare protected loaded: string;
  declare protected spinnerVisible: boolean;

  constructor() {
    super();
    this.triggerZone = 'header';
    this.toggleIgnoreSelector = '';
    this.hoverDelay = 150;
    this.accent = '';
    this.ready = false;
    this.mount = 'eager';
    this.animationStrategy = 'height';
    this.contentHtml = '';
    this.loadingDelay = 0;
    this.pending = false;
    this.loadState = 'idle';
    this.loaded = '';
    this.spinnerVisible = true;
  }
}
