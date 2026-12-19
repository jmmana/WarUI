import type { PropertyDeclarations } from 'lit';
import { CheckboxBaseGroupProperties } from './checkbox-base-group-properties.js';

/** Motion, activation and group link properties of the checkbox. */
export abstract class CheckboxBaseActivationProperties extends CheckboxBaseGroupProperties {
  static override properties: PropertyDeclarations = {
    announceChanges: {
      type: Boolean,
      attribute: 'announce-changes',
      reflect: true,
    },

    animated: { type: Boolean, reflect: true },

    animationDuration: {
      type: Number,
      attribute: 'animation-duration',
      reflect: true,
    },

    invalid: { type: Boolean, reflect: true },

    loading: { type: Boolean, reflect: true },

    hitTarget: { type: Number, attribute: 'hit-target', reflect: true },

    debounceActivation: {
      type: Boolean,
      attribute: 'debounce-activation',
      reflect: true,
    },

    activationThreshold: {
      type: Number,
      attribute: 'activation-threshold',
      reflect: true,
    },

    autoFocus: { type: Boolean, attribute: 'autofocus', reflect: true },

    preventContextMenu: {
      type: Boolean,
      attribute: 'prevent-context-menu',
      reflect: true,
    },

    exclusive: { type: Boolean, reflect: true },

    parentId: { type: String, attribute: 'parent-id' },

    childIds: { type: String, attribute: 'child-ids' },

    minSelected: { type: Number, attribute: 'min-selected' },
  };

  declare announceChanges: boolean;

  declare animated: boolean;

  declare animationDuration: number;

  declare invalid: boolean;

  declare loading: boolean;

  declare hitTarget: number;

  declare debounceActivation: boolean;

  declare activationThreshold: number;

  declare autoFocus: boolean;

  declare preventContextMenu: boolean;

  declare exclusive: boolean;

  declare parentId: string;

  declare childIds: string;

  declare minSelected: number;

  constructor() {
    super();
    this.announceChanges = false;
    this.animated = true;
    this.animationDuration = 120;
    this.invalid = false;
    this.loading = false;
    this.hitTarget = 40;
    this.debounceActivation = false;
    this.activationThreshold = 250;
    this.autoFocus = false;
    this.preventContextMenu = false;
    this.exclusive = false;
    this.parentId = '';
    this.childIds = '';
    this.minSelected = 0;
  }

}
