/**
 * Lets an app rewrite, drop or reroute the live announcements and add its own.
 * Roadmap IDs: DATE-A16-F25.
 */
import type {
  WarDateTimePickerAnnouncement,
  WarDateTimePickerAnnouncementType,
} from '../announcement.js';
import { setLive } from '../announcement.js';
import type { DateTimePickerHost } from '../date-time-picker-host.js';
import { isoDay } from '../day-rules.js';
import { handleWarnOnce } from '../date-time-picker-validation.js';
import { handleFirstMonth } from '../date-time-picker-month-panels.js';
import { handleHeaderText } from '../date-time-picker-render-panel.js';

/** The title last seen per picker, and the announcement waiting for it to settle. */
const titles = new WeakMap<
  DateTimePickerHost,
  { text: string; timer?: ReturnType<typeof setTimeout> }
>();

/** The message the app's interceptor leaves: its own, none (`null`) or the given one. */
function getRewritten(
  host: DateTimePickerHost,
  announcement: WarDateTimePickerAnnouncement,
): string | null {
  try {
    const answer: unknown = host.onAnnounce?.(announcement);
    if (answer === null || typeof answer === 'string') return answer;
  } catch (error) {
    console.error(
      'war-date-time-picker: onAnnounce threw, the default message is used.',
      error,
    );
  }
  return announcement.message;
}

/** Runs one new message through the app's options before the region is drawn. */
export function handleSpeech(host: DateTimePickerHost): void {
  const message = host.live;
  if (!message) return;
  const announcement: WarDateTimePickerAnnouncement = {
    type: host.liveKind ?? 'status',
    message,
    date: isoDay(host.cursor),
    politeness: host.liveRegionPoliteness,
  };
  const text = host.suppressAnnouncements
    ? null
    : getRewritten(host, announcement);
  if (text === null && announcement.type === 'error')
    handleWarnOnce(
      host,
      'silent-error',
      'war-date-time-picker: an error announcement was suppressed (WCAG 3.3.1).',
    );
  if (text !== null && host.announcer)
    host.announcer.announce({ ...announcement, message: text });
  // With an app-wide announcer the picker's own region stays empty.
  host.live = host.announcer ? '' : (text ?? '');
}

/** Says a message of the app through the same channel. */
export async function handleSay(
  host: DateTimePickerHost,
  message: string,
  type: WarDateTimePickerAnnouncementType = 'custom',
): Promise<void> {
  // The region has to be in the page before the message is.
  host.speaks = true;
  setLive(host, type, '');
  await host.updateComplete;
  setLive(host, type, message);
  await host.updateComplete;
}

/** Announces the month or year on screen once it changes, when the title does not. */
export function handleViewTitle(host: DateTimePickerHost): void {
  const dropdowns = host.view === 'day' && (host.monthDropdown || host.yearDropdown);
  const delay = host.announcementDebounceMs;
  if (delay === undefined && !dropdowns) return;
  if (!host.model || host.announceViewChanges === false) return;
  const text = host.getDigits(handleHeaderText(host, handleFirstMonth(host)));
  const seen = titles.get(host);
  if (seen?.text === text) return;
  clearTimeout(seen?.timer);
  // The first title, and one changed behind a closed popup, are only noted.
  if (!seen || (host.display === 'popup' && !host.open)) {
    titles.set(host, { text });
    return;
  }
  titles.set(host, {
    text,
    timer: setTimeout(() => void handleSay(host, text, 'navigation'), delay ?? 0),
  });
}
