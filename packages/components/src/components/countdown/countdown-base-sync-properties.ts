import type { PropertyDeclarations } from 'lit';
import { CountdownBaseListeners } from './countdown-base-listeners.js';

/** Storage, sync, visibility, calendar and announcement properties of the countdown. */
export abstract class CountdownBaseSyncProperties extends CountdownBaseListeners {
  static override properties: PropertyDeclarations = {
    persistStorage: { attribute: 'persist-storage' },

    syncKey: { attribute: 'sync-key' },

    pauseWhenHidden: { type: Boolean, attribute: 'pause-when-hidden' },

    calendarTitle: { attribute: 'calendar-title' },

    calendarDetails: { attribute: 'calendar-details' },

    calendarDuration: { attribute: 'calendar-duration' },

    announcement: { state: true },
  };

  declare persistStorage: 'local' | 'session';

  declare syncKey: string | undefined;

  declare pauseWhenHidden: boolean;

  declare calendarTitle: string | undefined;

  declare calendarDetails: string | undefined;

  declare calendarDuration: number | string;

  declare protected announcement: string;

  constructor() {
    super();
    this.persistStorage = 'local';
    this.pauseWhenHidden = false;
    this.calendarDuration = '1h';
    this.announcement = '';
  }

}
