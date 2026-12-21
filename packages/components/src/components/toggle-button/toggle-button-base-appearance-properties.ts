import type { PropertyDeclarations } from 'lit';


import { WarToggleButtonBaseContentProperties } from './toggle-button-base-content-properties.js';

/** Label, tone, appearance, size, motion and accessibility properties of the toggle button. */
export abstract class WarToggleButtonBaseAppearanceProperties extends WarToggleButtonBaseContentProperties {
  /** Declares the reactive appearance properties of the toggle button. @exception default-path */
  static override properties: PropertyDeclarations = {
    tone: { reflect: true },
    appearance: { reflect: true },
    size: { reflect: true },
    shape: { reflect: true },
    animated: {
      reflect: true,
      converter: {
        fromAttribute: (v: string | null) => v !== 'false',
        toAttribute: (v: unknown) => (v ? null : 'false'),
      },
    },
    transitionDuration: { type: Number, attribute: 'transition-duration' },
    ignoreModifiers: { type: Boolean, attribute: 'ignore-modifiers' },
    density: { reflect: true },
    labelledBy: { attribute: 'labelled-by' },
    describedBy: { attribute: 'described-by' },
    announceChanges: {
      attribute: 'announce-changes',
      converter: {
        fromAttribute: (v: string | null) => v !== 'false',
        toAttribute: (v: unknown) => (v ? null : 'false'),
      },
    },
  };

  declare tone:
    | 'primary'
    | 'neutral'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | undefined;
  declare appearance: 'filled' | 'outlined' | 'soft' | undefined;
  declare size: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  declare shape: 'circle' | 'rounded' | 'square' | 'pill' | undefined;
  declare animated: boolean;
  declare transitionDuration: number;
  declare ignoreModifiers: boolean;
  declare density: 'compact' | 'spacious' | undefined;
  declare labelledBy: string | undefined;
  declare describedBy: string | undefined;
  declare announceChanges: boolean;

  constructor() {
    super();
    this.animated = true;
    this.announceChanges = true;
    this.transitionDuration = 150;
    this.ignoreModifiers = false;
    this.size = 'md';
  }
}
