import type { ButtonGroupHost } from './button-group-host.js';
import {
  type LimitKind,
  sameList,
  sameValue,
  serialize,
  refusal,
} from './group-selection.js';
import type {
  WarButtonGroupChangeSource,
  WarButtonGroupChange,
} from './button-group-types.js';
import { toggleOwn, handleRunHandler, openUndoOffer } from './button-group-undo-repeat.js';
import { applySavePersisted, emitRangeChange, applyGoToPage, getRovingElements } from './button-group-options-range.js';
import { getActiveClock } from './button-group-metrics.js';
import { getT } from './button-group-locale-formatting.js';
import { limits as runLimits, buttonValue, isLink, getSelectables, getIndexOfValue, getOrdered } from './button-group-value-queries.js';
import { isBlocked } from './button-group-mixed-selection.js';
import { emitInteraction } from './button-group-roving-keyboard.js';

/** Executes emitSay for WarButtonGroup. */
export function emitSay(host: ButtonGroupHost, text: string): void {
  getActiveClock(host).clearTimeout(host.feedbackTimer);
  host.feedback = text;
  if (text) {
    host.announce(text, { level: 'minimal' });
    host.feedbackTimer = getActiveClock(host).setTimeout(
      () => (host.feedback = ''),
      4000,
    );
  }
}
/** Executes applyRefuse for WarButtonGroup. */
export function applyRefuse(
  host: ButtonGroupHost,
  kind: LimitKind,
  value: unknown,
): void {
  const limit = runLimits(host)[kind];
  host.emit('limit', { kind, limit, value });
  emitSay(host, 
    getT(host, kind === 'min' ? 'selectionMin' : 'selectionMax', { n: limit }),
  );
}
/** Executes setSelection for WarButtonGroup. */
export function setSelection(host: ButtonGroupHost, next: unknown[]): void {
  host.selected = next;
  host.value = next[0];
  host.values = [...next];
}
/** Executes applyRequest for WarButtonGroup. */
export function applyRequest(
  host: ButtonGroupHost,
  list: unknown[],
  source: WarButtonGroupChangeSource,
  interactionSource: 'pointer' | 'keyboard' | 'api' = 'pointer',
): boolean {
  const previous = host.current();
  const next = getOrdered(host, list);
  if (sameList(previous, next)) return false;
  const indices = next.map((value) => getIndexOfValue(host, value));
  const detail: WarButtonGroupChange = {
    value: next[0] ?? null,
    values: next,
    previous,
    source,
    index: indices[0] ?? -1,
    indices,
  };
  if (!host.emit('change-request', detail, { cancelable: true })) return false;
  if (host.controlled) return true;
  setSelection(host, next);
  if (source !== 'reset') applySavePersisted(host);
  host.emit('change', detail);
  if (host.pattern === 'range') {
    emitRangeChange(host, detail.value);
  }
  emitInteraction(host, 
    source === 'clear' ? 'clear' : source === 'reset' ? 'reset' : 'select',
    detail.value,
    detail.index,
    interactionSource,
  );
  return handleLength(next, host);
}
/** Handles length for request. */
function handleLength(next: unknown[], host: ButtonGroupHost) {
  if (next.length === 0) {
    host.announce(host.localize.message('selectionCleared'), {
      level: 'normal',
    });
  } else {
    const names = next
      .map((v) => {
        const btn = getSelectables(host)
          .find((b) => sameValue(buttonValue(host, b), v));
        return btn ? host.text(btn) : serialize(v);
      })
      .filter(Boolean);
    if (names.length > 0) {
      host.announce(
        host.localize.message('buttonGroupSelectedItems', {
          items: names.join(', '),
        }),
        { level: 'normal' }
      );
    }
  }
  return true;
}

/** Executes toggle for WarButtonGroup. */
export function toggle(host: ButtonGroupHost, value: unknown): boolean {
  const current = host.current();
  const limits = runLimits(host);
  const on = current.some((item) => sameValue(item, value));
  const blocked = refusal(current, !on, limits, host.mode);
  if (blocked) {
    applyRefuse(host, blocked, value);
    return false;
  }
  let next: unknown[];
  if (host.mode === 'single') next = on ? [] : [value];
  else
    next = on
      ? current.filter((item) => !sameValue(item, value))
      : [...current, value];
  const done = host.request(next, 'click', 'pointer');
  if (done && !host.controlled && Array.isArray(host.mixedValues)) {
    host.mixedValues = host.mixedValues.filter(
      (item) => !sameValue(item, value),
    );
  }
  return done;
}
/** Handles handleClick callback for WarButtonGroup. */
export function handleClick(host: ButtonGroupHost, event: MouseEvent): void {
  if (event.defaultPrevented || host.disabledByForm) return;
  const buttons = host.buttons();
  const path = event.composedPath();
  const index = buttons.findIndex((button) => path.includes(button));
  const button = buttons[index];
  if (!button || isBlocked(host, button)) return;
  const value = buttonValue(host, button);
  if (host.isRoving) {
    const visible = getRovingElements(host);
    const at = visible.indexOf(button);
    if (at >= 0) host.rovingIndex = at;
  }
  host.emit('select', { value, index, button, mode: host.mode });
  if (host.pattern === 'pager') {
    const nav = button.getAttribute('data-war-group-pager-nav');
    if (nav === 'prev') {
      applyGoToPage(host, host.page - 1, 'pointer');
      return;
    }
    if (nav === 'next') {
      applyGoToPage(host, host.page + 1, 'pointer');
      return;
    }
    if (nav === 'page') {
      const targetPage = Number(button.getAttribute('data-war-group-page'));
      if (Number.isFinite(targetPage)) {
        applyGoToPage(host, targetPage, 'pointer');
        return;
      }
    }
  }
  if (host.mode === 'action' || isLink(host, button)) {
    toggleOwn(host, button, index, value);
    host.emit('action', { value, index, button });
    emitInteraction(host, 
      host.splitMenu && index === 0 ? 'split' : 'action',
      value,
      index,
      'pointer',
      button.hasAttribute('data-private'),
    );
    handleRunHandler(host, button, index, value);
    return;
  }
  const first = getSelectables(host)
    .find((item) => sameValue(buttonValue(host, item), value));
  if (first === button && host.toggle(value)) openUndoOffer(host, button);
}
