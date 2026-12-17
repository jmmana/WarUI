import { applySlots, explainMask } from './mask-engine.js';
import type { WarMaskedInputState, WarMaskedInputStorage, WarMaskedInputDefinition, WarMaskedInputSnapshot } from './masked-input-types.js';
import type { MaskedInputHost } from './masked-input-host.js';
import type { WarMaskedInput } from './war-masked-input.js';

/** Computes now for WarMaskedInput. */
export function now(host: MaskedInputHost): number {
  return host.clock?.() ?? Date.now();
}

/** Computes errorState for WarMaskedInput. */
export function errorState(host: MaskedInputHost): string {
  return host.failure;
}

/** Computes rawValue for WarMaskedInput. */
export function rawValue(host: MaskedInputHost): string {
  if (!host.rewrites) return host.value;
  return host.run(host.value).raw;
}

/** Computes typedValue for WarMaskedInput. */
export function typedValue(host: MaskedInputHost): unknown {
  const typed = host.spec?.typed;
  if (!host.value) return null;
  return typed
    ? host.guard(
        () => typed(host.value, host.rawValue, host.context),
        host.rawValue,
      )
    : host.rawValue;
}

/** Computes maskComplete for WarMaskedInput. */
export function maskComplete(host: MaskedInputHost): boolean {
  return !host.value || !host.rewrites || host.run(host.value).complete;
}

/** Computes completion for WarMaskedInput. */
export function completion(host: MaskedInputHost): WarMaskedInputState {
  if (!host.value) return 'empty';
  return host.maskComplete ? 'complete' : 'partial';
}

/** Computes formValue for WarMaskedInput. */
export function formValue(host: MaskedInputHost): string {
  let next =
    host.submitValue === 'raw'
      ? host.rawValue
      : host.submitValue === 'typed'
        ? host.serialise(host.typedValue)
        : host.value;
  if (host.includeAffixes && next)
    next = `${host.prefixText}${next}${host.suffixText}`;
  return next;
}

/** Executes setMask for WarMaskedInput. */
export function setMask(host: MaskedInputHost, mask: string): void {
  const raw = host.rawValue;
  host.mask = mask;
  host.write(raw);
}

/** Executes setCaret for WarMaskedInput. */
export function setCaret(host: MaskedInputHost, characters: number): void {
  const position = applySlots(host.value, host.slotsFor(), {
    caretRaw: characters,
  }).caret;
  host.focus();
  host.setSelectionRange(position, position);
}

/** Executes undo for WarMaskedInput. */
export function undo(host: MaskedInputHost): void {
  host.step(false);
}

/** Executes redo for WarMaskedInput. */
export function redo(host: MaskedInputHost): void {
  host.step(true);
}

/** Executes describeMask for WarMaskedInput. */
export function describeMask(host: MaskedInputHost): string {
  return explainMask(host.slotsFor()).text;
}

/** Executes exampleValue for WarMaskedInput. */
export function exampleValue(host: MaskedInputHost): string {
  const sample = host.spec?.sample;
  if (typeof sample === 'function') return sample(host.context);
  return sample ?? explainMask(host.slotsFor('')).example;
}

/** Computes textAlternative for WarMaskedInput. */
export function textAlternative(host: MaskedInputHost): string {
  const name = host.label || host.getAttribute('aria-label') || 'Field';
  const shown =
    host.secret || host.visibleChars !== undefined
      ? `${host.rawValue.length} characters`
      : host.value || 'empty';
  return `${name}: ${shown}, ${host.completion}`;
}

/** Executes describeChanges for WarMaskedInput. */
export function describeChanges(host: MaskedInputHost): string {
  return host.change || 'Nothing changed';
}

/** Executes toDefinition for WarMaskedInput. */
export function toDefinition(host: MaskedInputHost): WarMaskedInputDefinition {
  return {
    mask: host.mask,
    preset: host.preset,
    country: host.country,
    idType: host.idType,
    groups: host.groups,
    required: host.required,
  };
}

/** Executes fromDefinition for WarMaskedInput. */
export function fromDefinition(host: MaskedInputHost, definition: Partial<WarMaskedInputDefinition>): void {
  Object.assign(host, definition);
}

/** Executes getState for WarMaskedInput. */
export function getState(host: MaskedInputHost): WarMaskedInputSnapshot {
  return {
    value: host.value,
    raw: host.rawValue,
    typed: host.typedValue,
    state: host.completion,
    mask: host.maskFor(),
    valid: host.validity.valid,
    errors: host.errors,
  };
}

/** Computes eventLog for WarMaskedInput. */
export function eventLog(host: MaskedInputHost): readonly string[] {
  return host.log;
}

/** Executes getStats for WarMaskedInput. */
export function getStats(host: MaskedInputHost): Readonly< Record<'focus' | 'blur' | 'complete' | 'reject', number> > {
  return { ...host.stats };
}

/** Executes getDiagnostics for WarMaskedInput. */
export function getDiagnostics(host: MaskedInputHost): Record<string, unknown> {
  return {
    ...host.getState(),
    events: [...host.log],
    stats: host.getStats(),
    error: host.failure,
  };
}

/** Executes clearDraft for WarMaskedInput. */
export function clearDraft(host: MaskedInputHost): void {
  if (host.persistKey) host.storage?.removeItem(host.persistKey);
}

/** Computes storage for WarMaskedInput. */
export function storage(host: MaskedInputHost): WarMaskedInputStorage | undefined {
  return host.draftStorage ?? globalThis.localStorage;
}

/** Executes saveDraft for WarMaskedInput. */
export function saveDraft(host: MaskedInputHost): void {
  if (!host.persistKey || host.secret) return;
  host.guard(() => {
    if (!host.value) host.storage?.removeItem(host.persistKey);
    else
      host.storage?.setItem(
        host.persistKey,
        JSON.stringify({ value: host.value, at: host.now }),
      );
  }, undefined);
}

/** Executes restoreDraft for WarMaskedInput. */
export function restoreDraft(host: MaskedInputHost): void {
  if (host.restored || !host.persistKey || host.secret) return;
  host.restored = true;
  if (host.value) return;
  const draft = host.guard(
    () =>
      JSON.parse(host.storage?.getItem(host.persistKey) ?? 'null') as {
        value: string;
        at: number;
      } | null,
    null,
  );
  if (!draft) return;
  if (host.now - draft.at > host.draftTtl) host.clearDraft();
  else host.setValue(draft.value);
}

/** Executes trackEdit for WarMaskedInput. */
export function trackEdit(host: MaskedInputHost, value: string): void {
  const before = host.history.at(-1) ?? '';
  let at = 0;
  while (at < value.length && value[at] === before[at]) at++;
  const delta = value.length - before.length;
  host.change = host.secret
    ? 'The value changed'
    : delta > 0
      ? `Added ${value.slice(at, at + delta)} at position ${at + 1}`
      : delta < 0
        ? `Removed ${-delta} characters at position ${at + 1}`
        : `Replaced a character at position ${at + 1}`;
  // Fast typing is one undo step.
  if (host.history.length > 1 && host.now - host.lastEdit < host.undoGroupMs)
    host.history.pop();
  host.lastEdit = host.now;
  if (host.secret) host.history = [];
  if (host.autoAdvance && host.maskComplete && value)
    queueMicrotask(() => host.neighbour(1)?.focus());
}

/** Computes locked for WarMaskedInput. */
export function locked(host: MaskedInputHost): boolean {
  return (host.lockedUntil ?? 0) > host.now;
}

/** Handles tick callback for WarMaskedInput. */
export function tick(host: MaskedInputHost): void {
  host.seconds = Math.max(
    0,
    Math.ceil(((host.lockedUntil ?? 0) - host.now) / 1000),
  );
  if (host.seconds) return;
  clearInterval(host.lockTimer);
  host.lockTimer = undefined;
  host.readonly = false;
}
