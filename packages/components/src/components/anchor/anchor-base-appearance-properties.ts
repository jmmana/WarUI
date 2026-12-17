import type { WarAnchorVariant, WarAnchorSize, WarAnchorDensity, WarAnchorTheme } from './anchor-types.js';
import type { PropertyDeclarations } from 'lit';
import { AnchorBaseLocaleProperties } from './anchor-base-locale-properties.js';

/** Appearance, accessibility and keymap properties of the anchor. */
export abstract class AnchorBaseAppearanceProperties extends AnchorBaseLocaleProperties {
  static override properties: PropertyDeclarations = {
    variant: { reflect: true },

    size: { reflect: true },

    density: { reflect: true },

    touchTargets: {
      type: Boolean,
      reflect: true,
      attribute: 'touch-targets',
    },

    theme: { reflect: true },

    backToTop: { type: Boolean, attribute: 'back-to-top' },

    observeMutations: { type: Boolean, attribute: 'observe-mutations' },

    printMode: { reflect: true, attribute: 'print-mode' },

    virtual: { type: Boolean },

    strict: { type: Boolean },

    announce: {},

    textAlternative: { type: Boolean, attribute: 'text-alternative' },

    keymap: { attribute: false },

    palette: { attribute: false },
  };

  declare variant: WarAnchorVariant;

  declare size: WarAnchorSize;

  declare density: WarAnchorDensity;

  declare touchTargets: boolean;

  declare theme: WarAnchorTheme;

  declare backToTop: boolean;

  declare observeMutations: boolean;

  declare printMode: 'show' | 'hide';

  declare virtual: boolean;

  /** Reports duplicate and missing targets as soon as the list is built. */
  declare strict: boolean;

  declare announce: 'off' | 'polite';

  declare textAlternative: boolean;

  declare keymap: Record<string, () => unknown> | undefined;

  declare palette: readonly string[] | undefined;

  constructor() {
    super();
    this.variant = 'default';
    this.size = 'md';
    this.density = 'comfortable';
    this.touchTargets = false;
    this.theme = 'auto';
    this.backToTop = false;
    this.observeMutations = false;
    this.printMode = 'show';
    this.virtual = false;
    this.strict = false;
    this.announce = 'off';
    this.textAlternative = false;
  }

}
