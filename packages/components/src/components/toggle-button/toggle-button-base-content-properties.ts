import type { PropertyDeclarations } from 'lit';


import { WarToggleButtonBaseLayoutProperties } from './toggle-button-base-layout-properties.js';

/** Icon, badge, loading, shortcut, tooltip and label text properties of the toggle button. */
export abstract class WarToggleButtonBaseContentProperties extends WarToggleButtonBaseLayoutProperties {
  /** Declares the reactive content properties of the toggle button. @exception default-path */
  static override properties: PropertyDeclarations = {
    respectReducedMotion: {
      attribute: 'respect-reduced-motion',
      reflect: true,
      converter: {
        fromAttribute: (v: string | null) => v !== 'false',
        toAttribute: (v: unknown) => (v ? null : 'false'),
      },
    },
    liveText: { state: true },
    pressedLabel: { attribute: 'pressed-label' },
    unpressedLabel: { attribute: 'unpressed-label' },
    icon: { reflect: true },
    pressedIcon: { attribute: 'pressed-icon' },
    unpressedIcon: { attribute: 'unpressed-icon' },
    badge: { reflect: true },
    badgeVariant: { attribute: 'badge-variant', reflect: true },
    loading: { type: Boolean, reflect: true },
    shortcut: { reflect: true },
  };

  declare pressedLabel: string | undefined;
  declare unpressedLabel: string | undefined;
  declare icon: string | undefined;
  declare pressedIcon: string | undefined;
  declare unpressedIcon: string | undefined;
  declare badge: string | undefined;
  declare badgeVariant: string | undefined;
  declare loading: boolean;
  declare shortcut: string | undefined;
  declare respectReducedMotion: boolean;
  declare private liveText: string;

  constructor() {
    super();
    this.loading = false;
    this.respectReducedMotion = true;
    this.liveText = '';
  }
}
