/** `context.reportProgress`, as `submitProgress` shows it (FORM-A12-F26). */
import { handleIsolated } from './form-subscriptions.js';
import type { FormSubmission } from './form-submit.js';
import type { SubmitOutcome } from './form-submit-record.js';
import { emitStatus, isSpoken } from './form-submit-announce.js';

/** Reports closer than this are one, except the last. */
const PACE = 100;

/** Said once each, as the upload passes them. */
const MILESTONES = [25, 50, 75];

/**
 * Takes the progress of one send: 0 to 1, never back, and nothing once it has
 * ended or a newer send runs. Answers the reporter and what ends it.
 */
export function handleProgress(submission: FormSubmission, id: number) {
  const { form, record } = submission;
  let best = 0;
  let shownAt = -PACE;
  let isOver = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const render = () => {
    clearTimeout(timer);
    timer = undefined;
    if (isOver || id !== submission.latestId) return;
    const before = (record.submitProgress ?? 0) * 100;
    record.submitProgress = best;
    shownAt = Date.now();
    const passed = MILESTONES.filter(
      (mark) => before < mark && best * 100 >= mark,
    ).pop();
    if (passed && isSpoken(form))
      emitStatus(form, form.text('formProgress', { percent: passed }));
    form.syncState();
    handleIsolated(() => form.host.onSubmitProgress?.(best));
  };
  const report = (fraction: number) => {
    if (isOver || !Number.isFinite(fraction)) return;
    const next = Math.min(1, Math.max(0, fraction));
    if (next <= best && record.submitProgress !== null) return;
    best = next;
    const wait = shownAt + PACE - Date.now();
    if (wait <= 0 || best === 1) render();
    else timer ??= setTimeout(render, wait);
  };
  return {
    report,
    stop: ({ status }: SubmitOutcome) => {
      clearTimeout(timer);
      isOver = true;
      // Called off: the bar goes back to nothing.
      if (status !== 'aborted' || id !== submission.latestId) return;
      record.submitProgress = null;
    },
  };
}
