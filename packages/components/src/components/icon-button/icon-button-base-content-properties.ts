import { DEFAULT_ICON_SET } from './icon-registry.js';
import { type PropertyDeclarations } from 'lit';
import { IconButtonLifecycleBase } from './icon-button-base-lifecycle.js';

/** Declares the icon, label, locale and appearance properties of the icon button. */
export class IconButtonContentPropertiesBase extends IconButtonLifecycleBase {
  static override properties: PropertyDeclarations = {
    icon: { reflect: true },
    iconSet: { attribute: 'icon-set', reflect: true },
    filled: { type: Boolean, reflect: true },
    active: { type: Boolean, reflect: true },
    activeIcon: { attribute: 'active-icon', reflect: true },
    toggle: { type: Boolean, reflect: true },
    label: { reflect: true },
    locale: { reflect: true },
    numberingSystem: { attribute: 'numbering-system', reflect: true },
    badgeFormat: { attribute: 'badge-format', reflect: true },
    currency: { reflect: true },
    unit: { reflect: true },
    bidi: { reflect: true },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale', reflect: true },
    writingMode: { attribute: 'writing-mode', reflect: true },
    lineHeight: { type: Number, attribute: 'line-height', reflect: true },
    theme: { reflect: true },
    palette: { reflect: true },
    fontScale: { type: Number, attribute: 'font-scale', reflect: true },
    showLabel: { type: Boolean, attribute: 'show-label', reflect: true },
    labelPosition: { attribute: 'label-position', reflect: true },
    labelMinWidthPx: { type: Number, attribute: 'label-min-width-px' },
    iconSize: { attribute: 'icon-size', reflect: true },
    color: { reflect: true },
    size: { reflect: true },
    tone: { reflect: true },
    appearance: { reflect: true },
    shape: { reflect: true },
    mirror: { reflect: true },
    lazy: { type: Boolean, reflect: true },
  };

  declare icon: string;

  declare iconSet: string;

  declare filled: boolean;

  declare active: boolean;

  declare activeIcon: string;

  declare toggle: boolean;

  declare label: string;

  declare locale: string | undefined;

  declare numberingSystem: string | undefined;

  declare badgeFormat:
    'decimal' | 'compact' | 'percent' | 'currency' | 'unit' | undefined;

  declare currency: string | undefined;

  declare unit: string | undefined;

  declare bidi: 'isolate' | 'plaintext' | 'none' | undefined;

  declare pseudoLocale: boolean;

  declare writingMode:
    'horizontal-tb' | 'vertical-rl' | 'vertical-lr' | undefined;

  declare lineHeight: number | undefined;

  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast' | undefined;

  declare palette:
    'default' | 'sequential' | 'diverging' | 'categorical' | undefined;

  declare fontScale: number | undefined;

  declare showLabel: boolean;

  declare labelPosition: 'end' | 'start' | 'top' | 'bottom';

  declare labelMinWidthPx: number | undefined;

  declare iconSize: string | undefined;

  declare color: string | undefined;

  declare size: 'xs' | 'sm' | 'md' | 'lg' | 'xl';

  declare tone:
    | 'primary'
    | 'neutral'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | undefined;

  declare appearance: 'filled' | 'outlined' | 'soft' | undefined;

  declare shape: 'circle' | 'rounded' | 'square' | 'pill';

  declare mirror: 'auto' | 'always' | 'never';

  declare lazy: boolean;

  constructor() {
    super();
    this.icon = '';
    this.iconSet = DEFAULT_ICON_SET;
    this.filled = false;
    this.active = false;
    this.activeIcon = '';
    this.toggle = false;
    this.label = '';
    this.showLabel = false;
    this.labelPosition = 'end';
    this.size = 'md';
    this.shape = 'rounded';
    this.mirror = 'auto';
    this.lazy = false;
    this.pseudoLocale = false;
  }
}
