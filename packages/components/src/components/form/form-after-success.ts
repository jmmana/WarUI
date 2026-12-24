/** What the values become after a successful send, as `afterSuccess` says. */
import type { FormController } from './form-controller.js';
import { createFormCopy } from './form-data.js';
import type { WarFormValues } from './form-types.js';

const isBranch = (value: unknown): value is Record<string, unknown> =>
  Object.prototype.toString.call(value) === '[object Object]';

/** The same shape with nothing in it; rows of a list stay. */
function getEmpty(value: unknown): unknown {
  if (Array.isArray(value))
    return value.every(isBranch) ? value.map(getEmpty) : [];
  if (isBranch(value))
    return Object.fromEntries(
      Object.entries(value).map(([key, part]) => [key, getEmpty(part)]),
    );
  if (typeof value === 'string') return '';
  return typeof value === 'boolean' ? false : undefined;
}

/** `server` over `sent`, so what the answer leaves out is kept. */
function getMerged(sent: unknown, server: unknown): unknown {
  if (!isBranch(sent) || !isBranch(server))
    return server === undefined ? sent : server;
  const merged: Record<string, unknown> = { ...sent };
  for (const [key, value] of Object.entries(server))
    merged[key] = getMerged(sent[key], value);
  return merged;
}

/** What was in the form when it was sent, and the part of it that went. */
interface Saved {
  full: WarFormValues;
  sent: WarFormValues;
}

/** With `trackChanges` a success keeps the values, unless the page chose. */
const getMode = ({ host }: FormController) =>
  host.afterSuccess ??
  (host.lockWhilePending === 'trackChanges' ? 'keep' : undefined);

function getStart(
  form: FormController,
  { full, sent }: Saved,
  result: unknown,
): unknown {
  const { host, values } = form;
  const mode = getMode(form);
  if (mode === 'keep') return full;
  if (mode === 'reset') return values.initial;
  if (mode === 'clear') return getEmpty(values.initial);
  const server = host.reinitializeFrom?.(result, sent) ?? result;
  return getMerged(full, isBranch(server) ? server : undefined);
}

/** Moves the starting values, and with them what counts as changed. */
export function applyAfterSuccess(
  form: FormController,
  saved: Saved,
  result: unknown,
): void {
  const { values } = form;
  const mode = getMode(form);
  if (!mode) return;
  const isKept = mode === 'keep';
  // `keep` moves only the baseline: edits made while sending stay.
  const current = createFormCopy(values.current);
  const touched = [...values.touched];
  values.rebase(getStart(form, saved, result));
  form.extras.history.clear();
  if (isKept) {
    values.current = current;
    for (const path of touched) values.touched.add(path);
  } else form.checks.clear();
  form.writes.renderAll();
  form.syncState();
}
