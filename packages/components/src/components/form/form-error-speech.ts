/** What is read to a screen reader about errors, as `liveAnnouncements` says. */
import type { FormController } from './form-controller.js';

export type Politeness = 'polite' | 'assertive';

/** Queues a text; automatic ones are silent when turned off. */
export function emitSpeech(
  form: FormController,
  message: string,
  politeness: Politeness,
  isAsked = false,
): void {
  const options = form.host.liveAnnouncements ?? {};
  if (!isAsked && options.enabled === false) return;
  const chosen = isAsked ? politeness : (options.politeness ?? politeness);
  const region = chosen === 'assertive' ? form.live : form.polite;
  region.delay = Math.max(0, options.debounceMs ?? 150);
  region.announce(message);
}
