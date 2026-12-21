import { asBoolean } from './menu-bar-converters.js';
import type { WarMenuBarItem } from './menu-bar-types.js';
import type { PropertyDeclarations } from 'lit';
import { MenuBarBaseThemeProperties } from './menu-bar-base-theme-properties.js';

/** Shortcut, state and message properties of the menu bar. */
export abstract class MenuBarBaseShortcutProperties extends MenuBarBaseThemeProperties {
  static override properties: PropertyDeclarations = {
    itemTemplate: { attribute: false },

    showAccessKeys: { type: Boolean, attribute: 'show-access-keys' },

    activationKey: { attribute: 'activation-key' },

    registerShortcuts: {
      converter: asBoolean,
      attribute: 'register-shortcuts',
    },

    customShortcuts: { attribute: false },

    persistKey: { attribute: 'persist-key' },

    focusAfter: { attribute: 'focus-after' },

    disabled: { type: Boolean, reflect: true },

    loading: { type: Boolean },

    error: {},
  };


  declare itemTemplate: ((item: WarMenuBarItem) => unknown) | undefined;

  declare showAccessKeys: boolean;

  /** Key that moves focus to the bar from anywhere. */
  declare activationKey: string;

  declare registerShortcuts: boolean;

  declare customShortcuts: Record<string, string> | undefined;

  declare persistKey: string;

  declare focusAfter: 'trigger' | 'previous' | 'none';

  declare disabled: boolean;

  declare loading: boolean;

  declare error: string;

  /** Sets the default values of the shortcut properties. @exception default-path */
  constructor() {
    super();
    Object.assign(this, {
      showAccessKeys: false,
      activationKey: '',
      registerShortcuts: true,
      persistKey: '',
      focusAfter: 'trigger',
      disabled: false,
      loading: false,
      error: '',
    } satisfies Partial<Record<string, unknown>>);
  }

}
