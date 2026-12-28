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

/** The page's own place for these texts: a child with `slot="announcer"`. */
export function renderAnnouncer({ host }: FormController): HTMLElement | null {
  const own = host.querySelector<HTMLElement>(':scope > [slot="announcer"]');
  if (!own) return null;
  if (!own.hasAttribute('aria-live')) {
    own.setAttribute('aria-live', 'polite');
    own.setAttribute('role', 'status');
  }
  // Added here, so a page without one pays nothing for the slot.
  const root = host.shadowRoot;
  if (root && !root.querySelector('slot[name="announcer"]')) {
    const slot = host.ownerDocument.createElement('slot');
    slot.name = 'announcer';
    root.append(slot);
  }
  return own;
}

/** A polite text of a send: in the page's announcer, else the shared region. */
export function emitStatus(form: FormController, text: string): void {
  const own = renderAnnouncer(form);
  if (own) own.textContent = text;
  else form.polite.announce(text);
}

/** Says politely that a send runs; answers what says how it ended. */
export function handleAnnounced(
  form: FormController,
  isNewest: () => boolean,
): (outcome: SubmitOutcome) => void {
  const say = (kind: WarFormAnnouncement) => {
    if (isSpoken(form) && isNewest())
      emitStatus(form, getAnnouncement(form, kind));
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
