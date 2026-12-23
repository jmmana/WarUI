import type { PropertyDeclarations } from 'lit';
import { TriStateBaseRender } from './tri-state-base-render.js';

/** Label, theme and announcement properties of the tri-state checkbox. */
export abstract class TriStateBaseLookProperties extends TriStateBaseRender {
  static override properties: PropertyDeclarations = {
    announcementFormatter: { attribute: false },

    uncheckedLabel: { type: String, attribute: 'unchecked-label' },

    indeterminateLabel: { type: String, attribute: 'indeterminate-label' },

    checkedLabel: { type: String, attribute: 'checked-label' },

    respectReducedMotion: {
      type: Boolean,
      attribute: 'respect-reduced-motion',
      reflect: true,
    },

    theme: { type: String, reflect: true },

    density: { type: String, reflect: true },

    checkedIcon: { type: String, attribute: 'checked-icon' },

    indeterminateIcon: { type: String, attribute: 'indeterminate-icon' },

    labelPosition: { type: String, attribute: 'label-position', reflect: true },

    labelAlign: { type: String, attribute: 'label-align', reflect: true },

    variant: { type: String, reflect: true },

    announcement: { state: true },

    errorShown: { state: true },
  };


  declare announcementFormatter:
    | ((state: 'unchecked' | 'indeterminate' | 'checked', label: string) => string)
    | undefined;

  declare uncheckedLabel: string;

  declare indeterminateLabel: string;

  declare checkedLabel: string;

  declare respectReducedMotion: boolean;

  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';

  declare density: 'compact' | 'comfortable' | 'spacious';

  declare checkedIcon: string;

  declare indeterminateIcon: string;

  declare labelPosition: 'end' | 'start';

  declare labelAlign: 'center' | 'top';

  declare variant: 'default' | 'accent' | 'subtle';

  declare announcement: string;

  declare errorShown: boolean;

  constructor() {
    super();
    this.announcementFormatter = undefined;
    this.uncheckedLabel = '';
    this.indeterminateLabel = '';
    this.checkedLabel = '';
    this.respectReducedMotion = true;
    this.theme = 'auto';
    this.density = 'comfortable';
    this.checkedIcon = '✓';
    this.indeterminateIcon = '−';
    this.labelPosition = 'end';
    this.labelAlign = 'center';
    this.variant = 'default';
    this.announcement = '';
    this.errorShown = false;
  }

}
