/** Says when the value waiting for OK changes, in confirm mode. */
import type { DateTimePickerHost } from './date-time-picker-host.js';

/** The draft last announced, per picker. */
const drafts = new WeakMap<DateTimePickerHost, number>();

/** Emits `draft-change` once for each new value that waits for OK. */
export function syncDraftChange(host: DateTimePickerHost): void {
  const draft = host.draft;
  if (draft === drafts.get(host)) return;
  if (draft === undefined) {
    drafts.delete(host);
    return;
  }
  drafts.set(host, draft);
  host.emit('draft-change', { value: host.getPendingValue() });
}
