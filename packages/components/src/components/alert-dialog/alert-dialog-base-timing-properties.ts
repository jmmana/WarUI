import type { WarAlertDialogLabels } from './alert-dialog-i18n.js';
import type { PropertyDeclarations } from 'lit';
import { AlertDialogBaseStateProperties } from './alert-dialog-base-state-properties.js';

/** Timing, accessibility, locale and surface properties of the alert dialog. */
export abstract class AlertDialogBaseTimingProperties extends AlertDialogBaseStateProperties {
  static override properties: PropertyDeclarations = {
    holdMs: { type: Number, attribute: 'hold-ms' },

    undoMs: { type: Number, attribute: 'undo-ms' },

    preventEnterConfirm: { type: Boolean, attribute: 'prevent-enter-confirm' },

    sessionSeconds: { type: Number, attribute: 'session-seconds' },

    labelledBy: { type: String, attribute: 'labelled-by' },

    describedBy: { type: String, attribute: 'described-by' },

    locale: { type: String },

    messages: { attribute: false },

    subject: { type: String },

    surface: { type: String, reflect: true },

    density: { type: String, reflect: true },

    headerStyle: { type: String, attribute: 'header-style', reflect: true },

    form: { type: String },

    unmountOnClose: { type: Boolean, attribute: 'unmount-on-close' },
  };

  /** Milliseconds Confirm must be held. */
  declare holdMs: number;

  declare undoMs: number;

  declare preventEnterConfirm: boolean;

  /** Session expiry countdown; Confirm extends the session. */
  declare sessionSeconds: number;

  /** Id of an outside element that names the dialog. */
  declare labelledBy: string;

  /** Id of an outside element that describes the dialog. */
  declare describedBy: string;

  declare locale: string;

  declare messages: Partial<WarAlertDialogLabels> | undefined;

  /** Dynamic value shown in a `bdi` where the description says `{subject}`. */
  declare subject: string;

  declare surface: 'elevated' | 'outlined' | 'glass' | 'flat';

  declare density: 'compact' | 'comfortable' | 'spacious';

  declare headerStyle: 'none' | 'accent' | 'tint';

  /** Id of a form submitted by Confirm after it validates. */
  declare form: string;

  declare unmountOnClose: boolean;

  constructor() {
    super();
    this.holdMs = 0;
    this.undoMs = 0;
    this.preventEnterConfirm = false;
    this.sessionSeconds = 0;
    this.labelledBy = '';
    this.describedBy = '';
    this.locale = '';
    this.subject = '';
    this.surface = 'outlined';
    this.density = 'comfortable';
    this.headerStyle = 'accent';
    this.form = '';
    this.unmountOnClose = false;
  }

}
