import { VirtualScrollerRuntimeState } from './virtual-scroller-runtime-state.js';
import type { WarVirtualScrollerTemplateResult, WarVirtualScrollerItemContext } from './virtual-scroller-api-types.js';

/** Theming and headless properties. */
export abstract class VirtualScrollerThemingProps extends VirtualScrollerRuntimeState {
  static override properties = {
    ...VirtualScrollerRuntimeState.properties,
    perfHud: { type: Boolean, attribute: 'perf-hud', reflect: true },
    metricsInterval: { type: Number, attribute: 'metrics-interval' },
    devLeakCheck: { type: Boolean, attribute: 'dev-leak-check' },
    motion: { reflect: true },
    headless: { type: Boolean, reflect: true },
    theme: { reflect: true },
    themeTokens: { attribute: false },
    itemClass: { attribute: false },
    viewportClass: { attribute: 'viewport-class' },
    classPrefix: { attribute: 'class-prefix' },
    scrollbar: { reflect: true },
    scrollbarVisibility: { attribute: 'scrollbar-visibility', reflect: true },
    positioning: {},
    devDiagnostics: { type: Boolean, attribute: 'dev-diagnostics' },
    styleInjection: { attribute: 'style-injection' },
    styleHref: { attribute: 'style-href' },
    itemTemplate: { attribute: false },
    loaderPosition: { attribute: 'loader-position' },
  };

  declare perfHud: boolean;
  declare metricsInterval: number;
  declare devLeakCheck: boolean;
  declare headless: boolean;
  declare themeTokens: Record<string, string> | null;
  declare itemClass:
    | ((
        item: unknown,
        index: number,
        state: {
          focused: boolean;
          selected: boolean;
          active: boolean;
          scrolling: boolean;
        },
      ) => string | string[] | null)
    | null;
  declare viewportClass: string;
  declare classPrefix: string;
  declare scrollbar: 'native' | 'overlay' | 'auto' | null;
  declare scrollbarVisibility: 'always' | 'hover' | 'scrolling';
  declare positioning: 'absolute' | 'transform';
  declare devDiagnostics: boolean;
  declare styleInjection: 'constructable' | 'link' | 'none';
  declare styleHref: string;
  declare itemTemplate:
    | ((
        context: WarVirtualScrollerItemContext,
      ) => WarVirtualScrollerTemplateResult | string)
    | null;
  declare loaderPosition: 'end' | 'start';

  constructor() {
    super();
    this.perfHud = false;
    this.metricsInterval = 1000;
    this.devLeakCheck = false;
    this.headless = false;
    this.themeTokens = null;
    this.itemClass = null;
    this.viewportClass = '';
    this.classPrefix = 'war-vs';
    this.scrollbar = null;
    this.scrollbarVisibility = 'always';
    this.positioning = 'absolute';
    this.devDiagnostics = false;
    this.styleInjection = 'constructable';
    this.styleHref = '';
    this.itemTemplate = null;
    this.loaderPosition = 'end';
  }
}
