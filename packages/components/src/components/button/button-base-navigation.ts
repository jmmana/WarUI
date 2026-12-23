import type { PropertyDeclarations } from 'lit';
import { defaultTrueConverter, optionalBooleanConverter } from '../../base/converters.js';
import type { WarButtonContrastWarning } from './button-colors-base.js';
import type { WarButtonDevWarning } from './war-button.js';
import { ButtonBaseApi } from './button-base-api.js';


/** The navigation properties of the button. */
export class ButtonBaseNavigation extends ButtonBaseApi {
  declare iconOnly: boolean;
  declare label: string;
  declare loading: boolean;
  declare labelWhileLoading: string | undefined;
  declare loadingText: string | undefined;
  declare preserveWidth: boolean;
  declare disabled: boolean;
  declare softDisabled: boolean;
  declare href: string | undefined;
  declare target: string | undefined;
  declare rel: string | undefined;
  declare download: string | undefined;
  declare type: 'button' | 'submit' | 'reset';
  declare name: string;
  declare value: string;
  declare pressed: boolean | undefined;
  declare description: string | undefined;
  onPressedChange?: (pressed: boolean) => void;
  onOverflowChange?: (truncated: boolean) => void;
  onContrastWarning?: (warning: WarButtonContrastWarning) => void;
  onDevWarning?: (warning: WarButtonDevWarning) => void;

  static override properties: PropertyDeclarations = {
  iconOnly: { type: Boolean, attribute: 'icon-only', reflect: true },
  loading: { type: Boolean, reflect: true },
  labelWhileLoading: { attribute: 'label-while-loading' },
  loadingText: { attribute: 'loading-text' },
  preserveWidth: {
      attribute: 'preserve-width',
      converter: defaultTrueConverter,
    },
  disabled: { type: Boolean, reflect: true },
  softDisabled: { type: Boolean, attribute: 'soft-disabled', reflect: true },
  label: { reflect: true },
  href: { reflect: true },
  target: { reflect: true },
  rel: { reflect: true },
  download: { reflect: true },
  type: { reflect: true },
  name: { reflect: true },
  value: { reflect: true },
  pressed: {
      converter: optionalBooleanConverter,
    },
  description: { reflect: true },
  };

  constructor() {
    super();
    this.iconOnly = false;
    this.label = '';
    this.loading = false;
    this.preserveWidth = true;
    this.disabled = false;
    this.softDisabled = false;
    this.type = 'button';
    this.name = '';
    this.value = '';
  }
}
