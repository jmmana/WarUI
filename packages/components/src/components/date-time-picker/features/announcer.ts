/**
 * Lets an app rewrite, drop or reroute the live announcements and add its own.
 * Roadmap IDs: DATE-A16-F25.
 */
import type { WarDateTimePickerAnnouncement } from '../announcement.js';
import { setLive } from '../announcement.js';
import type { DateTimePickerHost } from '../date-time-picker-host.js';
import { isoDay } from '../day-rules.js';
import { handleWarnOnce } from '../date-time-picker-validation.js';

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
): Promise<void> {
  // The region has to be in the page before the message is.
  host.speaks = true;
  setLive(host, 'custom', '');
  await host.updateComplete;
  setLive(host, 'custom', message);
  await host.updateComplete;
}
