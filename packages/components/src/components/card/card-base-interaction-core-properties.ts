import type { PropertyDeclarations } from 'lit';
import { CardStatePropertiesBase } from './card-base-state-properties.js';

/** Declares the first group of properties of the card component: CardInteractionCorePropertiesBase. */
export class CardInteractionCorePropertiesBase extends CardStatePropertiesBase {
  static override properties: PropertyDeclarations = {
    variant: { reflect: true },
    appearance: { reflect: true },
    tone: { reflect: true },
    elevation: { reflect: true },
    hoverElevation: { attribute: 'hover-elevation', reflect: true },
    focusElevation: { attribute: 'focus-elevation', reflect: true },
    interactive: { type: Boolean, reflect: true },
    radius: { reflect: true },
    shape: { reflect: true },
    accent: { reflect: true },
    accentPosition: { attribute: 'accent-position', reflect: true },
    selected: { type: Boolean, reflect: true },
    selectable: { type: Boolean, reflect: true },
    checked: { type: Boolean, reflect: true },
    checkable: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    name: { reflect: true },
    href: { reflect: true },
    target: { reflect: true },
    rovingTabindex: {
      type: Boolean,
      attribute: 'roving-tabindex',
      reflect: true,
    },
    orientation: { reflect: true },
    favouritable: { type: Boolean, reflect: true },
    favourited: { type: Boolean, reflect: true },
    pending: { type: Boolean, reflect: true },
    reorderable: { type: Boolean, reflect: true },
  };
  declare variant: 'filled' | 'outlined' | 'soft' | 'elevated';  declare appearance: 'filled' | 'outlined' | 'soft';  declare tone:
    'primary' | 'neutral' | 'success' | 'warning' | 'danger' | 'info';  declare elevation: string;  declare hoverElevation: string;  declare focusElevation: string;  declare interactive: boolean;  declare radius: string;  declare shape: 'circle' | 'rounded' | 'square' | 'pill';  declare accent: string;  declare accentPosition: 'start' | 'end' | 'top' | 'bottom';  declare selected: boolean;  declare selectable: boolean;  declare checked: boolean;  declare checkable: boolean;  declare disabled: boolean;  declare name: string;  declare href: string;  declare target: '_self' | '_blank';  declare rovingTabindex: boolean;  declare orientation: 'both' | 'horizontal' | 'vertical';  declare favouritable: boolean;  declare favourited: boolean;  declare pending: boolean;  declare reorderable: boolean;
  constructor() {
    super();
    this.variant = 'filled';
    this.appearance = 'filled';
    this.tone = 'primary';
    this.elevation = '';
    this.hoverElevation = '';
    this.focusElevation = '';
    this.interactive = false;
    this.radius = '';
    this.shape = 'rounded';
    this.accent = '';
    this.accentPosition = 'start';
    this.selected = false;
    this.selectable = false;
    this.checked = false;
    this.checkable = false;
    this.disabled = false;
    this.name = '';
    this.href = '';
    this.target = '_self';
    this.rovingTabindex = false;
    this.orientation = 'both';
    this.favouritable = false;
    this.favourited = false;
    this.pending = false;
    this.reorderable = false;
  }
}
