import type { PropertyDeclarations } from 'lit';

import {
  type WarInputGroupMenuItem,
  type WarInputGroupToggle,
} from './input-group-model.js';

import { WarInputGroupBaseFormatProperties } from './input-group-base-format-properties.js';

/** Declares the keyboard, action, input helper and validation properties of the input group. */
export abstract class WarInputGroupBaseBehaviorProperties extends WarInputGroupBaseFormatProperties {
  static override properties: PropertyDeclarations = {
    autoAdvance: { type: Boolean, attribute: 'auto-advance' },
    combine: {},
    range: { type: Boolean },
    orientation: { reflect: true },
    overflow: { reflect: true },
    minInputWidth: { attribute: 'min-input-width' },
    gap: {},
    unjoined: { type: Boolean, reflect: true },
    radius: {},
    shape: { reflect: true },
    breakpoint: { type: Number },
    alignItems: { attribute: 'align-items' },
    size: { reflect: true },
    density: { reflect: true },
    width: {},
    block: { type: Boolean, reflect: true },
    keyboardNavigation: {
      type: Boolean,
      attribute: 'keyboard-navigation',
    },
    focusOrder: { attribute: false },
    menuItems: { attribute: false },
    splitButton: { type: Boolean, attribute: 'split-button' },
    rememberLast: { type: Boolean, attribute: 'remember-last' },
    toggles: { attribute: false },
    copyable: { type: Boolean },
    copyFormat: { attribute: 'copy-format' },
    writeClipboard: { attribute: false },
    steppers: { type: Boolean },
    step: { type: Number },
    min: { type: Number },
    max: { type: Number },
    generator: { attribute: false },
    suggestions: { attribute: false },
    recent: { type: Boolean },
    voiceInput: { attribute: false },
    scanner: { attribute: false },
  };

  declare autoAdvance: boolean;
  /** Text that joins several parts into `value`. */
  declare combine: string;
  declare range: boolean;
  declare orientation: 'horizontal' | 'vertical';
  declare overflow: 'shrink' | 'wrap' | 'hide';
  declare minInputWidth: string;
  declare gap: string;
  declare unjoined: boolean;
  declare radius: string;
  declare shape: 'square' | 'rounded' | 'pill';
  /** Stacks the parts when the element is narrower than this many pixels. */
  declare breakpoint: number;
  declare alignItems: 'stretch' | 'center' | 'baseline';
  declare size: 'sm' | 'md' | 'lg';
  declare density: 'compact' | 'default' | 'comfortable';
  declare width: string;
  declare block: boolean;
  declare keyboardNavigation: boolean;
  declare focusOrder: readonly string[] | undefined;
  declare menuItems: readonly WarInputGroupMenuItem[] | undefined;
  declare splitButton: boolean;
  declare rememberLast: boolean;
  declare toggles: readonly WarInputGroupToggle[] | undefined;
  declare copyable: boolean;
  declare copyFormat: string;
  declare writeClipboard: ((text: string) => Promise<void>) | undefined;
  declare steppers: boolean;
  declare step: number;
  declare min: number | undefined;
  declare max: number | undefined;
  declare generator: (() => string) | undefined;
  declare suggestions:
    | readonly string[]
    | ((query: string) => Promise<readonly string[]>)
    | undefined;
  declare recent: boolean;
  declare voiceInput: (() => Promise<string>) | undefined;
  declare scanner: (() => Promise<string>) | undefined;

  constructor() {
    super();
    Object.assign(this, {
      autoAdvance: false,
      combine: ' ',
      range: false,
      orientation: 'horizontal',
      overflow: 'shrink',
      minInputWidth: '',
      gap: '',
      unjoined: false,
      radius: '',
      shape: 'rounded',
      breakpoint: 0,
      alignItems: 'stretch',
      size: 'md',
      density: 'default',
      width: '',
      block: false,
      keyboardNavigation: false,
      splitButton: false,
      rememberLast: false,
      copyable: false,
      copyFormat: '{value}',
      steppers: false,
      step: 1,
      recent: false,
    } satisfies Partial<Record<string, unknown>>);
  }
}
