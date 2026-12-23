/** Saving of the draft; loaded with the editing state. */
import { inPlaceEditorText } from './in-place-editor-model.js';
import type { InPlaceEditorHost } from './in-place-editor-host.js';

/** Runs the async validator, when the other rules passed. */
async function handleAsyncValidation(host: InPlaceEditorHost, value: unknown): Promise<void> {
  host.validate(value);
  if (!host.errors.length && host.asyncValidator) {
    host.validating = true;
    host.requestUpdate();
    const controller = new AbortController();
    host.abort = controller;
    try {
      const problem = await host.asyncValidator(value, controller.signal);
      if (problem) host.errors = [problem];
    } catch (error) {
      if (!controller.signal.aborted)
        host.errors = [
          error instanceof Error ? error.message : inPlaceEditorText(error),
        ];
    }
    host.validating = false;
  }
  host.send('validate', { errors: host.errors, valid: !host.errors.length });
}

/** Validates `next` and saves it. Resolves to true when the value was kept. */
export async function handleSave(host: InPlaceEditorHost, next: unknown): Promise<boolean> {
  await handleAsyncValidation(host, next);
  if (host.errors.length && host.blockInvalid) {
    if (host.focusOnError) host.focusField();
    host.send('validate', { errors: host.errors, valid: false });
    host.requestUpdate();
    return false;
  }
  if (host.skipUnchanged && host.isEqual(next, host.value)) {
    host.finish('unchanged');
    return true;
  }
  if (host.confirm && !host.confirming) {
    host.confirming = true;
    host.requestUpdate();
    return false;
  }
  host.confirming = false;
  if (!host.send('beforesave', { value: next, previous: host.value }, true))
    return false;
  return handleCommit(host, next);
}

/** Keeps the value while offline and remembers the save for later. */
function handleOfflineSave(host: InPlaceEditorHost, next: unknown): boolean {
  host.pendingSaves.push(next);
  host.value = next;
  host.finish('save');
  host.send('offline', { pending: host.pendingSaves.length });
  return true;
}

/** Shows the error of a failed save and rolls an optimistic value back. */
function handleSaveFailure(host: InPlaceEditorHost, error: unknown, next: unknown, previous: unknown): void {
  host.saving = false;
  if (host.optimistic) {
    host.value = previous;
    host.send('rollback', { value: previous });
  }
  const message = host.mapError
    ? host.mapError(error)
    : error instanceof Error
      ? error.message
      : inPlaceEditorText(error);
  host.errorMessage = message || host.msg('failed');
  host.errors = [host.errorMessage];
  if (!host.editing && host.optimistic) {
    host.draftReady = true;
    host.editing = true;
    host.draft = host.toDraft(next);
  }
  host.send('saveerror', { error: message, value: next });
  host.speak(host.errorMessage, 'minimal');
  host.requestUpdate();
}

/** Stores `next`, through `saveHandler` when there is one. */
export async function handleCommit(host: InPlaceEditorHost, next: unknown): Promise<boolean> {
  const previous = host.value;
  host.pushUndo(previous);
  host.lastAction = () => void handleCommit(host, next);
  const online =
    host.online ?? host.ownerDocument.defaultView?.navigator.onLine;
  if (host.offlineQueue && online === false)
    return handleOfflineSave(host, next);
  if (host.optimistic) {
    host.value = next;
    host.finish('save');
  }
  if (!host.saveHandler) {
    handleSaved(host, next, previous);
    return true;
  }
  host.saving = true;
  host.errorMessage = '';
  host.speak(host.msg('saving'), 'minimal');
  host.abort = new AbortController();
  const mine = ++host.seq;
  try {
    const response = await host.saveHandler(next, {
      signal: host.abort.signal,
      version: host.version,
      previous,
    });
    if (mine !== host.seq) return false;
    const saved =
      host.mapResponse && response !== undefined
        ? host.mapResponse(response)
        : next;
    handleSaved(host, saved === undefined ? next : saved, previous);
    return true;
  } catch (error) {
    if (mine !== host.seq) return false;
    handleSaveFailure(host, error, next, previous);
    return false;
  }
}

/** Records a saved value and announces it. */
function handleSaved(host: InPlaceEditorHost, saved: unknown, previous: unknown): void {
  host.saving = false;
  host.value = saved;
  host.lastSaved = saved;
  host.audit.push({
    value: saved,
    at: host.clock ? host.clock() : Date.now(),
  });
  if (host.audit.length > host.historyLimit) host.audit.shift();
  host.version += 1;
  host.errors = [];
  if (host.successFeedback !== 'none') host.feedback = host.msg('saved');
  host.send('change', { value: saved, previous });
  host.send('save', { value: saved });
  if (host.editing) host.finish('save');
  if (host.cellMode && host.moveOnSave !== 'none')
    host.send('move', { to: host.moveOnSave });
  host.speak(host.msg('saved'), 'minimal');
  if (host.successFeedback !== 'none')
    host.later(
      'feedback',
      () => {
        host.feedback = '';
        host.requestUpdate();
      },
      1500,
    );
  host.requestUpdate();
}

/** Saves the queued offline changes in order, stopping at the first failure. */
export async function handleFlush(host: InPlaceEditorHost): Promise<void> {
  const queue = host.pendingSaves.splice(0);
  for (const [index, value] of queue.entries()) {
    try {
      if (host.saveHandler)
        await host.saveHandler(value, {
          signal: new AbortController().signal,
          version: host.version,
          previous: host.lastSaved,
        });
      host.lastSaved = value;
      host.send('save', { value });
    } catch (error) {
      host.pendingSaves.unshift(...queue.slice(index));
      host.errorMessage =
        error instanceof Error ? error.message : host.msg('failed');
      host.send('saveerror', { error: host.errorMessage, value });
      break;
    }
  }
  host.requestUpdate();
}
