import type { PropertyDeclarations } from 'lit';
import { bool } from './button-group-constants.js';
import { WarElement } from '../../base/war-element.js';

/** Declares the orientation, attachment, size, variant, tone, responsive and sticky properties of the button group. */
export class ButtonGroupLayoutPropertiesBase extends WarElement {
  static override properties: PropertyDeclarations = {
    orientation: { reflect: true },
    attached: { converter: bool, reflect: true },
    gap: { reflect: true },
    block: { type: Boolean, reflect: true },
    equalWidth: { type: Boolean, attribute: 'equal-width', reflect: true },
    size: { reflect: true },
    variant: { reflect: true },
    tone: { reflect: true },
    appearance: { reflect: true },
    responsive: { reflect: true },
    breakpoint: { type: Number },
    overflow: { reflect: true },
    separator: {
      reflect: true,
      converter: {
        fromAttribute: (value: string | null) => (value === '' ? 'all' : value),
      },
    },
    iconOnly: { type: Boolean, attribute: 'icon-only', reflect: true },
    label: { reflect: true },
    hideLabel: { type: Boolean, attribute: 'hide-label', reflect: true },
    sticky: {
      reflect: true,
      converter: {
        fromAttribute: (value: string | null) => (value === '' ? 'top' : value),
      },
    },
    stickyOffset: { type: Number, attribute: 'sticky-offset' },
  };

  declare orientation: 'horizontal' | 'vertical';

  declare attached: boolean;

  declare gap: 'none' | 'xs' | 'sm' | 'md' | 'lg' | undefined;

  declare block: boolean;

  declare equalWidth: boolean;

  declare size: 'sm' | 'md' | 'lg' | undefined;

  declare variant:
    'primary' | 'secondary' | 'tertiary' | 'danger' | 'ghost' | 'link' | undefined;

  declare tone:
    'primary' | 'neutral' | 'success' | 'warning' | 'danger' | 'info' | undefined;

  declare appearance: 'filled' | 'outlined' | 'soft' | undefined;

  declare responsive: 'none' | 'wrap' | 'stack';

  declare breakpoint: number;

  declare overflow: 'none' | 'menu';

  declare separator: 'none' | 'all' | 'sections';

  declare iconOnly: boolean;

  declare label: string;

  declare hideLabel: boolean;

  declare sticky: 'none' | 'top' | 'bottom';

  declare stickyOffset: number;

  constructor() {
    super();
    this.orientation = 'horizontal';
    this.attached = true;
    this.block = false;
    this.equalWidth = false;
    this.responsive = 'none';
    this.breakpoint = 480;
    this.overflow = 'none';
    this.separator = 'none';
    this.iconOnly = false;
    this.label = '';
    this.hideLabel = false;
    this.sticky = 'none';
    this.stickyOffset = 0;
  }
}
