/** What a reader hears of a send: it is on its way, and it is saved (F25). */
import type { FormController } from './form-controller.js';
import type { SubmitOutcome } from './form-submit-record.js';
import type { WarFormAnnouncement } from './form-submit-types.js';

/** A send that ends sooner than this never says it is on its way. */
const HOLD = 150;

const TEXTS = {
  submitting: 'formSubmitting',
  saved: 'formSubmitSaved',
  failed: 'formSubmitFailed',
  cancelled: 'formSubmitCancelled',
  retrying: 'formRetrying',
} as const;

/** The page's words for a transition in `announcementMessages`, else ours. */
export function getAnnouncement(
  form: FormController,
  kind: WarFormAnnouncement,
  values: Record<string, number> = {},
): string {
  const own = form.host.announcementMessages?.[kind];
  if (own === undefined) return form.text(TEXTS[kind], values);
  return own.replace(/\{(\w+)\}/g, (all, name: string) =>
    String(values[name] ?? all),
  );
}

/** False with `announceSubmit` or `liveAnnouncements.enabled` false. */
export const isSpoken = (form: FormController): boolean =>
  form.host.isConnected &&
  form.host.announceSubmit !== false &&
  form.host.liveAnnouncements?.enabled !== false;

/** Says politely that a send runs; answers what says how it ended. */
export function handleAnnounced(
  form: FormController,
  isNewest: () => boolean,
): (outcome: SubmitOutcome) => void {
  const say = (kind: WarFormAnnouncement) => {
    if (isSpoken(form) && isNewest())
      form.polite.announce(getAnnouncement(form, kind));
  };
  // A send that tries again has said so: that stays.
  const timer = setTimeout(
    () => form.submission.record.retryAttempt ?? say('submitting'),
    HOLD,
  );
  return ({ status }) => {
    clearTimeout(timer);
    // A failure is said with the errors, a cancel by the one that cancels.
    if (status === 'success') say('saved');
  };
}
