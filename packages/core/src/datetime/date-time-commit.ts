import { getDayStart } from './date-time-value-codec.js';
import { type InvalidReason } from './codec.js';
import type { DateTimeConfig, DateTimeChangeSource } from './model-types.js';
import { getConfigValue, emitWarning, checkConfigIssues } from './date-time-config.js';
import { parseModelValue, serializeModelValue, normalizeModelMs, isEqualMs } from './date-time-value-codec.js';
import type { DateTimeModelHost } from './date-time-model-host.js';

export function emitChange(host: DateTimeModelHost, next: number | null, previous: number | null, source: DateTimeChangeSource): void {
    host.callbacks.onValueChange?.({
      value: serializeModelValue(host, next),
      ...getDayStart(host, next),
      previousValue: serializeModelValue(host, previous),
      source,
    });
  }

export function commitMs(host: DateTimeModelHost, next: number | null, source: DateTimeChangeSource, silent = false): boolean {
    const previous = host.committedMs;
    host.draft = undefined;
    host.invalidState = undefined;
    host.lastInputKey = undefined;
    if (isEqualMs(host, previous, next)) return false;
    if (host.isControlled) {
      if (host.lastRequest !== undefined && isEqualMs(host, host.lastRequest, next))
        return false;
      host.lastRequest = next;
    } else host.committedMs = next;
    if (!silent) emitChange(host, next, previous, source);
    flushDeferred(host);
    return true;
  }

export function flushDeferred(host: DateTimeModelHost): void {
    if (!host.deferred) return;
    const { raw } = host.deferred;
    host.deferred = undefined;
    receiveExternalValue(host, raw, false);
  }

export function receiveExternalValue(host: DateTimeModelHost, raw: unknown, initial: boolean): void {
    const parsed = parseModelValue(host, raw);
    host.draft = undefined;
    host.lastRequest = undefined;
    if (parsed.kind === 'empty') {
      host.committedMs = null;
      host.invalidState = undefined;
    } else if (parsed.kind === 'invalid') {
      host.committedMs = null;
      host.invalidState = { text: String(raw), reason: parsed.reason };
      host.callbacks.onInvalid?.(host.invalidState);
    } else {
      host.invalidState = undefined;
      host.committedMs = parsed.ms;
      if (getConfigValue(host, 'normalizeOnReceive')) {
        const normalized = normalizeModelMs(host, parsed.ms);
        if (!normalized.rejected && normalized.ms !== parsed.ms) {
          emitChange(host, normalized.ms, parsed.ms, 'normalization');
        }
      }
    }
    if (initial) host.lastInputKey = undefined;
  }

/** A parseable intermediate or final value from the UI (`null` clears). */
export function applyInput(host: DateTimeModelHost, ms: number | null, options: { source?: DateTimeChangeSource; text?: string } = {}): boolean {
    const source = options.source ?? 'selection';
    host.invalidState = undefined;
    let next = ms;
    if (ms !== null) {
      const normalized = normalizeModelMs(host, ms);
      if (normalized.violation)
        host.callbacks.onRangeViolation?.(normalized.violation);
      if (normalized.rejected) {
        host.invalidState = {
          text: options.text ?? String(serializeModelValue(host, ms)),
          reason: 'out-of-range',
        };
        host.callbacks.onInvalid?.(host.invalidState);
        return false;
      }
      next = normalized.ms;
    }
    host.draft = { ms: next };
    const key = `${next}`;
    if (key !== host.lastInputKey) {
      host.lastInputKey = key;
      host.callbacks.onValueInput?.({
        value: serializeModelValue(host, next),
        ...getDayStart(host, next),
        previousValue: serializeModelValue(host, host.committedMs),
        source,
      });
    }
    if (getConfigValue(host, 'commitOn') === 'input') return commitMs(host, next, source);
    return false;
  }

/** Text that cannot become a value. The raw text is kept until the next edit or value. */
export function applyInvalidInput(host: DateTimeModelHost, text: string, reason: InvalidReason): void {
    host.invalidState = { text, reason };
    host.draft = undefined;
    host.callbacks.onInvalid?.({ text, reason });
  }

/** Commits the pending draft. Returns whether the committed value changed. */
export function commitDraft(host: DateTimeModelHost, source: DateTimeChangeSource = 'commit'): boolean {
    if (host.invalidState || !host.draft) return false;
    return commitMs(host, host.draft.ms, source);
  }

/** Drops uncommitted edits and invalid text (Escape). Never emits `valueChange`. */
export function revertDraft(host: DateTimeModelHost): void {
    host.draft = undefined;
    host.lastRequest = undefined;
    host.invalidState = undefined;
    host.lastInputKey = undefined;
    flushDeferred(host);
  }

export function clearValue(host: DateTimeModelHost, options: { silent?: boolean } = {}): boolean {
    return commitMs(host, null, 'clear', options.silent === true);
  }

/** Imperative set. In controlled mode it only requests the change. */
export function setModelValue(host: DateTimeModelHost, raw: unknown, options: { silent?: boolean; commit?: boolean } = {}): boolean {
    const parsed = parseModelValue(host, raw);
    if (parsed.kind === 'invalid') {
      applyInvalidInput(host, String(raw), parsed.reason);
      return false;
    }
    const ms = parsed.kind === 'ok' ? normalizeModelMs(host, parsed.ms).ms : null;
    if (host.isControlled) {
      emitWarning(host, 'controlled-set',
        'setValue() on a controlled picker only requests the change. Fix: update the `value` property instead.',
      );
      if (options.silent !== true && !isEqualMs(host, host.committedMs, ms))
        emitChange(host, ms, host.committedMs, 'api');
      return false;
    }
    if (options.commit === false) {
      host.draft = { ms };
      if (options.silent !== true)
        host.callbacks.onValueInput?.({
          value: serializeModelValue(host, ms),
          ...getDayStart(host, ms),
          previousValue: serializeModelValue(host, host.committedMs),
          source: 'api',
        });
      return false;
    }
    return commitMs(host, ms, 'api', options.silent === true);
  }

/** Form reset: restores `defaultValue` (uncontrolled) or asks the host (controlled). */
export function resetModel(host: DateTimeModelHost): void {
    if (host.isControlled) {
      host.callbacks.onResetRequest?.();
      return;
    }
    const parsed = parseModelValue(host, host.initialDefault);
    const next = parsed.kind === 'ok' ? normalizeModelMs(host, parsed.ms).ms : null;
    commitMs(host, next, 'reset');
  }

export function updateModel(host: DateTimeModelHost, patch: DateTimeConfig): void {
    const hasValue = 'value' in patch;
    const { value, ...rest } = patch;
    Object.assign(host.cfg, rest);
    if ('defaultValue' in rest && !host.isControlled) {
      // Changing defaultValue after mount does not change the displayed value (documented).
    }
    checkConfigIssues(host);
    if (!hasValue) return;
    if (value === undefined) {
      if (host.isControlled)
        emitWarning(host, 'to-uncontrolled',
          'The `value` was set to undefined on a controlled picker. The picker stays controlled with its last value. Fix: use null for an empty controlled picker.',
        );
      return;
    }
    if (!host.isControlled) {
      emitWarning(host, 'to-controlled',
        'The picker switched from uncontrolled to controlled. It now follows `value`. Fix: choose one mode for the whole lifetime.',
      );
      host.isControlled = true;
    }
    applyExternal(host, value);
  }

export function applyExternal(host: DateTimeModelHost, incoming: unknown): void {
    if (host.hasPending) {
      const policy = getConfigValue(host, 'externalUpdatePolicy');
      host.callbacks.onExternalUpdateConflict?.({
        pendingText: host.inputText,
        pendingValue: host.draft ? serializeModelValue(host, host.draft.ms) : undefined,
        incoming,
        policy,
      });
      if (policy === 'ignore') return;
      if (policy === 'defer') {
        host.deferred = { raw: incoming };
        return;
      }
    }
    host.deferred = undefined;
    receiveExternalValue(host, incoming, false);
  }
