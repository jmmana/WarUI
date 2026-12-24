/** What is read to a screen reader about errors, as `liveAnnouncements` says. */
import type { FormController } from './form-controller.js';

export type Politeness = 'polite' | 'assertive';

const notes = new WeakMap<FormController, string>();

/** Words that go along with the next text read, so neither replaces the other. */
export function setSpeechNote(form: FormController, note: string): void {
  if (note) notes.set(form, note);
}

/** Those words, once: for who has to say them alone. */
export function takeSpeechNote(form: FormController): string {
  const note = notes.get(form) ?? '';
  notes.delete(form);
  return note;
}

/** Queues a text; automatic ones are silent when turned off. */
export function emitSpeech(
  form: FormController,
  message: string,
  politeness: Politeness,
  isAsked = false,
): void {
  const options = form.host.liveAnnouncements ?? {};
  if (!isAsked && (options.enabled === false || options.strategy === 'none'))
    return;
  if (!message) return;
  const chosen = isAsked ? politeness : (options.politeness ?? politeness);
  const region = chosen === 'assertive' ? form.live : form.polite;
  region.delay = Math.max(0, options.debounceMs ?? 150);
  // Isolation marks are for the eye; a reader could say them.
  const note = takeSpeechNote(form);
  const text = note ? `${message} ${note}` : message;
  region.announce(text.replace(/[\u2066-\u2069]/g, ''));
}
