import type { TextBoxHost } from './text-box-host.js';

/** Waits for the app to answer the text just proposed by a controlled field, and reverts on silence. */
export function setAnswerWatch(host: TextBoxHost): void {
  if (!host.controlled) return;
  // The app may have answered during the events: the revert writes its latest value.
  host.answer.send(host.value);
  host.answer.listen();
}
