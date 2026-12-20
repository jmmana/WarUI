import type { PropertyDeclarations } from 'lit';
import type { CardSlotName } from './card-regions.js';
import { toggle } from './card-media-render.js';
import { retry } from './card-content-phase-tabs.js';
import { CardInteractionPropertiesBase } from './card-base-interaction-properties.js';

/** Declares the menu, drag state, surface, theme, density, lazy content, metrics and test id properties of the card. */
export class CardSurfacePropertiesBase extends CardInteractionPropertiesBase {
  static override properties: PropertyDeclarations = {
    menu: { state: true },
    announcement: { state: true },
    dropEdge: { state: true },
    dragging: { state: true },
    readOnly: { type: Boolean, attribute: 'read-only', reflect: true },
    surface: { reflect: true },
    blurRadius: { attribute: 'blur-radius', reflect: true },
    gradient: { type: Boolean, reflect: true },
    surfaceTone: { attribute: 'surface-tone', reflect: true },
    lightDirection: { attribute: 'light-direction', reflect: true },
    printVariant: { attribute: 'print-variant', reflect: true },
    theme: { reflect: true },
    density: { reflect: true },
    unstyled: { type: Boolean, reflect: true },
    tokenMap: { attribute: false },
    present: { state: true },
    nested: { state: true },
    lazyContent: { type: Boolean, attribute: 'lazy-content', reflect: true },
    releaseContent: { type: Boolean, attribute: 'release-content' },
    animateExpand: { type: Boolean, attribute: 'animate-expand' },
    observeSize: { type: Boolean, attribute: 'observe-size' },
    fallbackText: { attribute: 'fallback-text' },
    errorHandler: { attribute: false },
    collectMetrics: { type: Boolean, attribute: 'collect-metrics' },
    metricsHandler: { attribute: false },
    deterministic: { type: Boolean, reflect: true },
    testId: { attribute: 'data-testid', reflect: true },
    testIds: { attribute: false },
  };

  declare protected menu: { left: number; top: number } | undefined;

  declare protected announcement: string;

  declare protected dropEdge: '' | 'before' | 'after';

  declare protected dragging: boolean;

  declare readOnly: boolean;

  declare surface: 'solid' | 'glass';

  declare blurRadius: string;

  declare gradient: boolean;

  declare surfaceTone: string;

  declare lightDirection:
    'top' | 'bottom' | 'start' | 'end' | 'top-start' | 'top-end';

  declare printVariant: 'simplified' | 'preserve';

  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';

  declare density: 'compact' | 'comfortable' | 'spacious' | undefined;

  declare unstyled: boolean;

  /** Maps semantic names (`surface`, `text`, `border`, `accent`, `radius`, `spacing`...) onto the tokens of an application, for example `{ surface: '--app-surface' }`. */
  declare tokenMap: Record<string, string> | null;

  declare protected present: ReadonlySet<CardSlotName>;

  declare protected nested: boolean;

  /** Defers the body (and `data-lazy-src` media) until the card is expanded or near the viewport. */
  declare lazyContent: boolean;

  /** With `lazyContent`: collapsing a card that is off-screen releases the deferred content again. */
  declare releaseContent: boolean;

  /** Animates the body height on expand and collapse (off by default; never with reduced motion or `deterministic`). */
  declare animateExpand: boolean;

  /** Fires `war-size-change` when the size of the card changes. */
  declare observeSize: boolean;

  /** Message shown instead of content that failed; the built-in text when empty. */
  declare fallbackText: string;

  /** Called with `(error, info)` when the card catches a fault. */
  declare errorHandler:
    | ((error: unknown, info: { source: string; count: number }) => void)
    | undefined;

  /** Reports timings of this card through `metricsHandler` and `war-metrics`. */
  declare collectMetrics: boolean;

  /** Called with the metrics of every expand and collapse while metrics are on. */
  declare metricsHandler:
    | ((metrics: {
        type: 'expand' | 'collapse';
        renderMs: number;
        animationMs: number;
        queuedMs: number;
        totalMs: number;
        contentHeight: number;
        animated: boolean;
        reducedMotion: boolean;
      }) => void)
    | undefined;

  /** Snapshot mode: no animations, sequential ids, frozen time. */
  declare deterministic: boolean;

  /** Stable test id, reflected as `data-testid`; internal parts get `<id>-<part>`. */
  declare testId: string | undefined;

  /** Test ids of internal parts, by part name, replacing the generated ones. */
  declare testIds:
    | {
        toggle?: string;
        header?: string;
        body?: string;
        footer?: string;
        actions?: string;
        media?: string;
        fallback?: string;
        retry?: string;
      }
    | undefined;

  constructor() {
    super();
    this.menu = undefined;
    this.announcement = '';
    this.dropEdge = '';
    this.dragging = false;
    this.readOnly = false;
    this.surface = 'solid';
    this.blurRadius = '';
    this.gradient = false;
    this.surfaceTone = '';
    this.lightDirection = 'top';
    this.printVariant = 'simplified';
    this.theme = 'auto';
    this.density = undefined;
    this.unstyled = false;
    this.tokenMap = null;
    this.present = new Set();
    this.nested = false;
    this.lazyContent = false;
    this.releaseContent = false;
    this.animateExpand = false;
    this.observeSize = false;
    this.fallbackText = '';
    this.collectMetrics = false;
    this.deterministic = false;
  }
}
