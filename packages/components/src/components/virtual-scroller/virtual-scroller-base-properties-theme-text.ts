import { type WarVirtualScrollerItemContext, type WarVirtualScrollerTemplateResult } from './virtual-scroller-public-types.js';
import { VirtualScrollerMetricsApiBase } from './virtual-scroller-base-metrics-api.js';

/** Declares the 2 properties from itemTemplate to loaderPosition. */
export abstract class VirtualScrollerPropertiesThemeTextBase extends VirtualScrollerMetricsApiBase {


  declare itemTemplate:
    | ((
        context: WarVirtualScrollerItemContext,
      ) => WarVirtualScrollerTemplateResult | string)
    | null;

  declare loaderPosition: 'end' | 'start';

  static override properties = {
    ...VirtualScrollerMetricsApiBase.properties,
    itemTemplate: { attribute: false },
    loaderPosition: { attribute: 'loader-position' },
  };

  constructor() {
    super();
    this.itemTemplate = null;
    this.loaderPosition = 'end';
  }
}
