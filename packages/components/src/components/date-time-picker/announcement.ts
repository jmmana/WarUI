/** What a message of the live region is about, and the one place it is written from. */

export type WarDateTimePickerAnnouncementType =
  | 'custom'
  | 'comparison'
  | 'error'
  | 'mode'
  | 'navigation'
  | 'range'
  | 'segment'
  | 'selection'
  | 'status'
  | 'zone';

/** One message on its way to the screen reader. */
export interface WarDateTimePickerAnnouncement {
  type: WarDateTimePickerAnnouncementType;
  message: string;
  /** The focused date, `yyyy-MM-dd`. */
  date: string;
  politeness: 'polite' | 'assertive';
}

/** An app-wide announcer that takes the messages instead of the live region. */
export interface WarDateTimePickerAnnouncer {
  announce(announcement: WarDateTimePickerAnnouncement): void;
}

interface LiveHost {
  live: string;
  liveKind?: WarDateTimePickerAnnouncementType | undefined;
}

/** Sets the live region's message and what it is about. */
export function setLive(
  host: LiveHost,
  type: WarDateTimePickerAnnouncementType,
  message: string,
): void {
  host.liveKind = type;
  host.live = message;
}
