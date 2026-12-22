import { syncForm } from './numeric-validation.js';
import { save } from './numeric-validation.js';
import { count as countStat } from './numeric-validation.js';
import { getText } from './numeric-state.js';
import './numeric-format.js';
import { exactDecimal } from './numeric-i18n.js';
import type { WarNumericChangeDetail } from './numeric-types.js';
import type { NumericTextBoxHost } from './numeric-host.js';

/** Executes change for WarNumericTextBox. */
export function applyChange(host: NumericTextBoxHost, value: number | null, history = true): void {
  host.draft = null;
  host.badInput = false;
  host.requestUpdate();
  if (value === host.value) return;
  if (host.controlled) {
    host.emit<WarNumericChangeDetail>('change', { value });
    return;
  }
  if (value === null) host.exact = null;
  if (history) {
    host.past.push(host.value);
    host.future = [];
  }
  host.value = value;
  if (value !== null && host.history)
    host.recent = [value, ...host.recent.filter((n) => n !== value)].slice(
      0,
      10,
    );
  host.log.push({
    from: host.past.at(-1) ?? null,
    to: value,
    at: host.now(),
  });
  if (host.log.length > 20) host.log.shift();
  if (host.announce)
    host.notice = getText(host, 'announce', {
      value: host.display(value) || getText(host, 'cleared'),
    });
  syncForm(host);
  countStat(host, 'changes');
  save(host);
  host.applyPairValue();
  host.emit<WarNumericChangeDetail>(
    'change',
    host.exact === null ? { value } : { value, exact: host.exact },
  );
}

/** Executes commit for WarNumericTextBox. */
export function handleCommit(host: NumericTextBoxHost): void {
  if (host.draft === null || host.disabled || host.readonly) return;
  clearTimeout(host.timer);
  const text = host.draft.trim();
  countStat(host, 'commits');
  if (!text) {
    host.change(null);
    host.emit<WarNumericChangeDetail>('commit', { value: host.value });
    return;
  }
  const parsed = host.parse(text);
  if (parsed === null || !Number.isFinite(parsed)) {
    host.draft = null;
    host.badInput = !(host.allowIntermediate && /^[+-]?[.,]?$/.test(text));
    host.requestUpdate();
  } else {
    const next = host.limit(parsed);
    if (host.valueType !== 'number') {
      const digits = exactDecimal(
        text,
        host.separators().decimal,
        host.valueType === 'bigint',
      );
      if (digits === null && host.valueType === 'bigint') {
        host.draft = null;
        host.badInput = true;
        host.requestUpdate();
        host.emit<WarNumericChangeDetail>('commit', { value: host.value });
        return;
      }
      host.exact =
        digits !== null && next === parsed && !host.prefix && !host.suffix
          ? digits
          : String(next);
    }
    if (next !== parsed)
      host.notice = getText(host, 'corrected', { value: next });
    host.change(next);
  }
  host.emit<WarNumericChangeDetail>('commit', { value: host.value });
}

/** Executes setValue for WarNumericTextBox. */
export function setValue(host: NumericTextBoxHost, value: number | null): void {
  if (host.disabled || host.readonly) return;
  host.change(
    value === null || !Number.isFinite(value) ? null : host.limit(value),
  );
}

/** Executes clear for WarNumericTextBox. */
export function clear(host: NumericTextBoxHost): void {
  if (host.disabled || host.readonly) return;
  host.change(null);
  host.focus();
}

/** Executes reset for WarNumericTextBox. */
export function reset(host: NumericTextBoxHost): void {
  host.formResetCallback();
}

/** Executes undo for WarNumericTextBox. */
export function applyUndo(host: NumericTextBoxHost): void {
  if (!host.past.length) return;
  countStat(host, 'undos');
  host.future.push(host.value);
  host.change(host.past.pop() ?? null, false);
}

/** Executes redo for WarNumericTextBox. */
export function redo(host: NumericTextBoxHost): void {
  if (!host.future.length) return;
  host.past.push(host.value);
  host.change(host.future.pop() ?? null, false);
}

/** Executes stepBy for WarNumericTextBox. */
export function applyStepCount(host: NumericTextBoxHost, count: number): void {
  if (host.disabled || host.readonly || host.plaintext) return;
  host.commit();
  countStat(host, 'steps');
  const step = host.step > 0 ? host.step : 1;
  const decimals =
    String(Number((count * step).toPrecision(12))).split('.')[1]?.length ?? 0;
  const current = host.value ?? 0;
  const places = Math.max(
    decimals,
    String(current).split('.')[1]?.length ?? 0,
  );
  const next = host.value === null ? 0 : current + count * step;
  host.change(host.limit(Number(next.toFixed(Math.min(places, 20)))));
}

/** Executes liveInput for WarNumericTextBox. */
export function liveInput(host: NumericTextBoxHost, text: string): void {
  host.emit<WarNumericChangeDetail>('input', { value: host.parse(text) });
  if (!host.liveUpdate) return;
  clearTimeout(host.timer);
  host.timer = setTimeout(() => {
    const parsed = host.parse(text);
    if (parsed === null || !Number.isFinite(parsed) || parsed === host.value)
      return;
    host.keepDraft = true;
    host.value = parsed;
    host.emit<WarNumericChangeDetail>('change', { value: parsed });
  }, host.debounce);
}

/** Handles handlePaste callback for WarNumericTextBox. */
export function handlePaste(host: NumericTextBoxHost, event: ClipboardEvent): void {
  if (host.disabled || host.readonly || host.plaintext) return;
  if (!host.paste) {
    event.preventDefault();
    return;
  }
  if (host.pasteMode === 'plain') return;
  const raw = event.clipboardData?.getData('text') ?? '';
  const cleaned =
    host.pasteMode === 'digits' ? raw.replace(/[^\d.,\-+]/g, '') : raw.trim();
  event.preventDefault();
  if (host.parse(cleaned) === null) {
    host.notice = getText(host, 'rejected', { value: raw });
    return;
  }
  countStat(host, 'pastes');
  host.draft = cleaned;
  host.commit();
}

/** Handles Arrow/Page stepping, Enter/Tab cell navigation, Escape cancel, and Home/End bounds. */
function handleNumericActionKey(host: NumericTextBoxHost, event: KeyboardEvent): void {
  const steps: Record<string, number> = {
    ArrowUp: 1,
    ArrowDown: -1,
    PageUp: 10,
    PageDown: -10,
  };
  const count = steps[event.key];
  if (count) {
    event.preventDefault();
    host.stepBy(count);
  } else if (host.cell && (event.key === 'Enter' || event.key === 'Tab')) {
    host.commit();
    const direction =
      event.key === 'Enter'
        ? event.shiftKey
          ? 'up'
          : 'down'
        : event.shiftKey
          ? 'previous'
          : 'next';
    if (event.key === 'Enter') event.preventDefault();
    host.emit('cell-move', { direction, value: host.value });
  } else if (event.key === 'Enter') {
    host.commit();
    host.internals?.form?.requestSubmit();
  } else if (event.key === 'Escape') {
    host.draft = null;
    host.requestUpdate();
  } else if (event.key === 'Home' || event.key === 'End') {
    const bound = event.key === 'Home' ? host.min : host.max;
    if (typeof bound !== 'number' || host.disabled || host.readonly) return;
    event.preventDefault();
    host.change(bound);
  }
}

/** Handles handleKey callback for WarNumericTextBox. */
export function handleKey(host: NumericTextBoxHost, event: KeyboardEvent): void {
  if (event.isComposing) return;
  if ((event.ctrlKey || event.metaKey) && !event.altKey) {
    const key = event.key.toLowerCase();
    if (key === 'z' || key === 'y') {
      event.preventDefault();
      if (key === 'y' || event.shiftKey) host.redo();
      else host.undo();
    }
    return;
  }
  if (
    host.keyboardAlternatives &&
    (event.shiftKey || event.altKey) &&
    (event.key === 'ArrowUp' || event.key === 'ArrowDown')
  ) {
    event.preventDefault();
    const size = event.shiftKey ? 10 : 0.1;
    host.stepBy(event.key === 'ArrowUp' ? size : -size);
    return;
  }
  if (event.altKey) return;
  if (host.filterKeys && event.key.length === 1) {
    const { decimal } = host.separators();
    const extra = host.shortcuts ? 'kmbKMB' : '';
    const allowed = `0123456789-+.,${decimal}${extra}%${host.prefix}${host.suffix} `;
    const point =
      (event.key === '.' || event.key === ',' || event.key === decimal) &&
      host.integer;
    if (!allowed.includes(event.key) || point) {
      event.preventDefault();
      countStat(host, 'rejected');
      host.notice = getText(host, 'rejected', { value: event.key }, 'notAllowed');
      return;
    }
  }
  handleNumericActionKey(host, event);
}

export { applyChange as change };

// Former names, kept for deep imports.
export { handleCommit as commit };
