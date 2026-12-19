import type { PropertyDeclarations } from 'lit';
import { CountdownBaseSyncProperties } from './countdown-base-sync-properties.js';

/** Reset, milestone, reminder, start and persistence properties of the countdown. */
export abstract class CountdownBaseReminderProperties extends CountdownBaseSyncProperties {
  static override properties: PropertyDeclarations = {
    earlyAccess: { attribute: 'early-access' },

    resetOnActivity: { type: Boolean, attribute: 'reset-on-activity' },

    page: { type: Boolean, reflect: true },

    progressFrom: { attribute: 'progress-from' },

    showPercent: { type: Boolean, attribute: 'show-percent' },

    printText: { attribute: 'print-text' },

    milestones: {},

    reminders: {},

    cueAt: { attribute: 'cue-at' },

    startAt: { attribute: 'start-at' },

    startWhen: { attribute: 'start-when' },

    persistKey: { attribute: 'persist-key' },
  };

  declare earlyAccess: number | string | undefined;

  declare resetOnActivity: boolean;

  declare page: boolean;

  declare progressFrom: string | number | Date | undefined;

  declare showPercent: boolean;

  declare printText: string | undefined;

  declare milestones: string | number[];

  declare reminders: string | number[];

  declare cueAt: string | number[];

  declare startAt: string | number | Date | undefined;

  declare startWhen: 'load' | 'visible' | 'manual' | undefined;

  declare persistKey: string | undefined;

  constructor() {
    super();
    this.resetOnActivity = false;
    this.page = false;
    this.showPercent = false;
    this.milestones = '';
    this.reminders = '';
    this.cueAt = '';
  }

}
