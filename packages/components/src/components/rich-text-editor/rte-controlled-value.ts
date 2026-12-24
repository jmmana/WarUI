/**
 * Controlled mode: `value` belongs to the app. With `answerWait` at 0, a change
 * the app does not answer while it is told comes back at once. With a wait, the
 * typed document stays, echoes of it and repeats of the old value change
 * nothing, any other value wins, and an answer later than the wait does not lose
 * what was typed meanwhile.
 */
import { createControlledAnswer, type ControlledAnswer } from '../../base/controlled-answer.js';
import { parseContent } from './rte-core.js';
import { docEquals, docSize, normalizeDoc } from './rte-doc.js';
import { diffStep, rebaseSteps } from './rte-engine-constants.js';
import type { RichTextNode } from './rte-schema.js';
import { type RichTextEditorHost } from './rte-editor-host.js';
import { getRichTextEditorInternals } from './rte-editor-internals.js';

/** How long documents given up after a silence are still recognised as answers. */
const LATE_ANSWER_MS = 10_000;
/** Sent documents remembered while the app has not answered. */
const SENT_LIMIT = 100;

/** The app's value as a document, or null when it cannot be read. */
function parseAppValue(host: RichTextEditorHost, value: unknown): RichTextNode | null {
  try {
    const { schema } = host.core;
    return normalizeDoc(schema, parseContent(value, schema)).doc;
  } catch {
    return null;
  }
}

/** The app's value as a document, or null when the editor already shows it. */
export function resolveLoadableValue(host: RichTextEditorHost, value: unknown): RichTextNode | null {
  const doc = parseAppValue(host, value);
  return doc && !docEquals(doc, host.core.getValue()) ? doc : null;
}

/** Shows a document of the app. A caret stays a caret, in place when the size is the same. */
function setAppDoc(host: RichTextEditorHost, doc: RichTextNode, keepHistory: boolean): void {
  const { core } = host;
  if (docEquals(doc, core.getValue())) return;
  const before = core.state.selection;
  const isSameSize = docSize(doc) === docSize(core.getValue());
  core.setValue(doc, { origin: 'external', keepHistory });
  if (before.type !== 'text' || before.anchor !== before.head) return;
  const after = core.state.selection;
  if (isSameSize) core.setSelection(before, 'external');
  else if (after.type === 'text' && after.anchor !== after.head)
    core.setTextSelection(Math.max(after.anchor!, after.head!), undefined, 'external');
}

/** Shows the value the app holds now. */
function setHeldValue(host: RichTextEditorHost, keepHistory: boolean): void {
  const doc = parseAppValue(host, host.value);
  if (doc) setAppDoc(host, doc, keepHistory);
}

/** The wait ran out: the app's value comes back, unless there is newer unsent text. */
function handleSilence(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  const { core, sentDocs } = internals;
  if (!core || host.value === undefined) return;
  const last = sentDocs.at(-1);
  // A debounced change not sent yet starts the wait again when it goes out.
  if (!last || !docEquals(last, core.getValue())) return;
  internals.sentDocs = [];
  setHeldValue(host, true);
  internals.droppedDocs = { base: core.getValue(), docs: sentDocs, at: Date.now() };
}

/** The record of what was sent and not answered. */
function getAnswer(host: RichTextEditorHost): ControlledAnswer<RichTextNode> {
  const internals = getRichTextEditorInternals(host);
  internals.answer ??= createControlledAnswer<RichTextNode>({
    wait: () => host.answerWait,
    revert: () => handleSilence(host),
    isComposing: () => !!internals.core?.isComposing,
    isSame: docEquals,
  });
  return internals.answer;
}

/** Forgets the sent documents and stops waiting for an answer. */
export function handleAnswerEnd(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  // Emptied first: `clear` asks for a revert, and nothing is left to put back.
  internals.sentDocs = [];
  internals.answer?.clear();
  internals.droppedDocs = undefined;
}

/** Tells the record what the app holds before the first edit, to know a repeat of it. */
export function handleAnswerStart(host: RichTextEditorHost): void {
  const held = host.value === undefined ? null : parseAppValue(host, host.value);
  if (held) getAnswer(host).receive(held);
}

/** The element left the page: what the app has not answered is given up. */
export function handleAnswerLeave(host: RichTextEditorHost): void {
  getRichTextEditorInternals(host).answer?.clear();
}

/** Remembers a document the app has to answer. */
function handleSentDoc(host: RichTextEditorHost, sent: RichTextNode): void {
  const internals = getRichTextEditorInternals(host);
  const answer = getAnswer(host);
  internals.sentDocs = [...internals.sentDocs, sent].slice(-SENT_LIMIT);
  answer.send(sent);
}

/**
 * After `onValueChange` and `war-change`: with no wait, the app's value is shown
 * at once; with one, starts waiting for the answer.
 */
export function handleSentChange(host: RichTextEditorHost): void {
  if (host.value === undefined || !host.core) return;
  if (!host.answerWait) return setHeldValue(host, true);
  handleSentDoc(host, host.core.getValue());
  getAnswer(host).listen();
}

/**
 * An answer to a document already given up: shows the newest one sent, puts what
 * was typed since on top of it, and sends that.
 */
function handleLateAnswer(host: RichTextEditorHost, index: number): void {
  const internals = getRichTextEditorInternals(host);
  const { core } = host;
  const { base, docs } = internals.droppedDocs!;
  const newest = docs.at(-1)!;
  const typed = diffStep(base, core.getValue());
  const pending = internals.sentDocs;
  handleAnswerEnd(host);
  setAppDoc(host, newest, true);
  // The app is still answering: the other documents sent are echoes to come.
  for (const doc of [...docs.slice(index + 1), ...pending]) handleSentDoc(host, doc);
  const answered = diffStep(base, newest);
  const moved = typed && answered ? rebaseSteps([typed], [answered], 1)[0] : undefined;
  const merged = moved?.apply(newest);
  if (moved && merged && 'doc' in merged) {
    core.setValue(merged.doc, { origin: 'user', keepHistory: true });
    core.setTextSelection(moved.from + moved.tokens.length);
  } else getAnswer(host).listen();
}

/** The app set `value`: leaves an echo alone, applies anything else. */
export function handleValueAnswer(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  const doc = parseAppValue(host, host.value);
  if (!doc) return;
  const hasSent = internals.sentDocs.length > 0;
  const index = internals.sentDocs.findIndex((sent) => docEquals(sent, doc));
  if (host.answerWait && !getAnswer(host).receive(doc)) {
    // A repeat of the old value answers nothing, so everything sent is kept.
    if (index < 0) return;
    internals.sentDocs = internals.sentDocs.slice(index + 1);
    internals.droppedDocs = undefined;
    return;
  }
  const dropped = internals.droppedDocs;
  const late = dropped && Date.now() - dropped.at < LATE_ANSWER_MS
    ? dropped.docs.findIndex((sent) => docEquals(sent, doc))
    : -1;
  if (late >= 0) return handleLateAnswer(host, late);
  // After a silence, the old value set again is still a repeat.
  if (dropped && !hasSent && docEquals(doc, host.core.getValue())) return;
  handleAnswerEnd(host);
  // A value changed by the app after an edit keeps the edit in undo.
  setAppDoc(host, doc, hasSent);
}
