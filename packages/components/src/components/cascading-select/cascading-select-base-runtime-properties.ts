import { type CascadingLoader, type WarCascadingSelectTemplateResult } from './cascading-select-types.js';
import { type CascadingMessageOverrides } from './cascading-messages.js';
import { type CascadingNode } from './cascading-model.js';
import { type PropertyDeclarations } from 'lit';
import { CascadingSelectFormPropertiesBase } from './cascading-select-base-form-properties.js';

/** Declares the loading, locale, theme and template properties of the cascading select. */
export class CascadingSelectRuntimePropertiesBase extends CascadingSelectFormPropertiesBase {
  static override properties: PropertyDeclarations = {
    loadData: { attribute: false },
    remoteSearch: { attribute: false },
    searchDelay: { type: Number, attribute: 'search-delay' },
    cache: { converter: (v: string | null) => v !== 'false' },
    cacheTtl: { type: Number, attribute: 'cache-ttl' },
    maxConcurrent: { type: Number, attribute: 'max-concurrent' },
    mode: {},
    resetOnChange: { type: Boolean, attribute: 'reset-on-change' },
    virtualize: { type: Boolean },
    rowHeight: { type: Number, attribute: 'row-height' },
    overscan: { type: Number },
    messages: { attribute: false },
    locale: { reflect: true },
    dir: { reflect: true },
    mirrorArrows: { type: Boolean, attribute: 'mirror-arrows', reflect: true },
    theme: { reflect: true },
    density: { reflect: true },
    motion: { reflect: true },
    announce: { converter: (v: string | null) => v !== 'false' },
    brandColor: { attribute: 'brand-color' },
    labelLocale: { attribute: false },
    testMode: { type: Boolean, attribute: 'test-mode' },
    error: { attribute: false },
    emptyTemplate: { attribute: false },
    errorTemplate: { attribute: false },
    optionTemplate: { attribute: false },
    state: { state: true },
  };

  declare loadData: CascadingLoader | undefined;

  declare remoteSearch:
    | ((
        text: string,
        signal: AbortSignal,
      ) => Promise<readonly unknown[]> | readonly unknown[])
    | undefined;

  declare searchDelay: number;

  declare cache: boolean;

  declare cacheTtl: number;

  declare maxConcurrent: number;

  declare mode: 'popup' | 'stepped';

  declare resetOnChange: boolean;

  declare virtualize: boolean;

  declare rowHeight: number;

  declare overscan: number;

  declare messages: CascadingMessageOverrides | undefined;

  declare locale: string;

  declare dir: string;

  declare mirrorArrows: boolean;

  declare theme: string;

  declare density: string;

  declare motion: string;

  declare announce: boolean;

  declare brandColor: string | undefined;

  declare labelLocale: string | undefined;

  declare testMode: boolean;

  declare error: unknown;

  declare emptyTemplate: (() => WarCascadingSelectTemplateResult | string) | undefined;

  declare errorTemplate:
    ((error: unknown) => WarCascadingSelectTemplateResult | string) | undefined;

  declare optionTemplate:
    ((node: CascadingNode) => WarCascadingSelectTemplateResult | string) | undefined;

  declare state: number;

  constructor() {
    super();
    this.searchDelay = 250;
    this.cache = true;
    this.cacheTtl = 0;
    this.maxConcurrent = 4;
    this.mode = 'popup';
    this.rowHeight = 36;
    this.overscan = 4;
    this.locale = '';
    this.dir = '';
    this.theme = 'auto';
    this.density = '';
    this.motion = 'auto';
    this.announce = true;
    this.state = 0;
  }
}
