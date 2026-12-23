/** When a debounced preview renders: after a pause, within the maximum wait, or on the next frame. */
import { devWarn } from '../../base/dev-warn.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import type { MarkdownEditorHost } from './markdown-editor-host.js';

/** The first edit not yet rendered, and the frame asked for, per editor. */
const dirtySince = new WeakMap<MarkdownEditorHost, number>();
const frames = new WeakMap<MarkdownEditorHost, number>();

/** Forgets what was scheduled, once the preview renders or a new plan replaces it. */
export function closePreviewSchedule(editor: MarkdownEditorHost): void {
  clearTimeout(getMarkdownEditorInternals(editor).previewTimer);
  const frame = frames.get(editor);
  if (frame !== undefined) cancelAnimationFrame(frame);
  frames.delete(editor);
  dirtySince.delete(editor);
}

/** Milliseconds to wait: the pause, cut short so the maximum wait holds. */
function getDelay(editor: MarkdownEditorHost, since: number): number {
  const pause = Math.max(0, editor.previewDebounceMs || 0);
  let most = editor.previewMaxWaitMs;
  if (!(most > 0)) return pause;
  if (most < pause) {
    devWarn(
      'war-markdown-editor',
      'previewMaxWaitMs is less than previewDebounceMs; the latter is used.',
    );
    most = pause;
  }
  return Math.max(0, Math.min(pause, since + most - Date.now()));
}

/** Plans one render; `run` is not called once the editor has left the page. */
export function setPreviewSchedule(
  editor: MarkdownEditorHost,
  run: () => void,
): void {
  const internals = getMarkdownEditorInternals(editor);
  const since = dirtySince.get(editor) ?? Date.now();
  dirtySince.set(editor, since);
  const fire = (): void => {
    frames.delete(editor);
    if (editor.isConnected && editor.isStale) run();
  };
  const delayMs = getDelay(editor, since);
  clearTimeout(internals.previewTimer);
  if (editor.previewUpdate === 'idle' && typeof requestIdleCallback === 'function')
    internals.previewTimer = setTimeout(() => requestIdleCallback(fire), 0);
  else if (editor.previewDebounceMs > 0)
    internals.previewTimer = setTimeout(fire, delayMs);
  else if (!frames.has(editor))
    frames.set(editor, requestAnimationFrame(fire));
  editor.emit('previewschedule', { delayMs });
}
