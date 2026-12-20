import type { ButtonGroupHost } from './button-group-host.js';
import { text } from './button-group-slot-content.js';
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
import { current, limits } from './button-group-value-queries.js';
import { buttons } from './button-group-layout-state.js';

/** Executes say for WarButtonGroup. */
export function say(host: ButtonGroupHost, text: string): void {
  host.activeClock.clearTimeout(host.feedbackTimer);
  host.feedback = text;
  if (text) {
    host.announce(text, { level: 'minimal' });
    host.feedbackTimer = host.activeClock.setTimeout(
      () => (host.feedback = ''),
      4000,
    );
  }
}
/** Executes refuse for WarButtonGroup. */
export function refuse(
  host: ButtonGroupHost,
  kind: LimitKind,
  value: unknown,
): void {
  const limit = host.limits()[kind];
  host.emit('limit', { kind, limit, value });
  host.say(
    host.t(kind === 'min' ? 'selectionMin' : 'selectionMax', { n: limit }),
  );
}
/** Executes setSelection for WarButtonGroup. */
export function setSelection(host: ButtonGroupHost, next: unknown[]): void {
  host.selected = next;
  host.value = next[0];
  host.values = [...next];
}
/** Executes request for WarButtonGroup. */
export function request(
  host: ButtonGroupHost,
  list: unknown[],
  source: WarButtonGroupChangeSource,
  interactionSource: 'pointer' | 'keyboard' | 'api' = 'pointer',
): boolean {
  const previous = host.current();
  const next = host.ordered(list);
  if (sameList(previous, next)) return false;
  const indices = next.map((value) => host.indexOfValue(value));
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
  host.setSelection(next);
  if (source !== 'reset') host.savePersisted();
  host.emit('change', detail);
  if (host.pattern === 'range') {
    host.emitRangeChange(detail.value);
  }
  host.emitInteraction(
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
        const btn = host
          .selectables()
          .find((b) => sameValue(host.buttonValue(b), v));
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
  const limits = host.limits();
  const on = current.some((item) => sameValue(item, value));
  const blocked = refusal(current, !on, limits, host.mode);
  if (blocked) {
    host.refuse(blocked, value);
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
/** Handles onClick callback for WarButtonGroup. */
export function onClick(host: ButtonGroupHost, event: MouseEvent): void {
  if (event.defaultPrevented || host.disabledByForm) return;
  const buttons = host.buttons();
  const path = event.composedPath();
  const index = buttons.findIndex((button) => path.includes(button));
  const button = buttons[index];
  if (!button || host.isBlocked(button)) return;
  const value = host.buttonValue(button);
  if (host.isRoving) {
    const visible = host.rovingElements();
    const at = visible.indexOf(button);
    if (at >= 0) host.rovingIndex = at;
  }
  host.emit('select', { value, index, button, mode: host.mode });
  if (host.pattern === 'pager') {
    const nav = button.getAttribute('data-war-group-pager-nav');
    if (nav === 'prev') {
      host.goToPage(host.page - 1, 'pointer');
      return;
    }
    if (nav === 'next') {
      host.goToPage(host.page + 1, 'pointer');
      return;
    }
    if (nav === 'page') {
      const targetPage = Number(button.getAttribute('data-war-group-page'));
      if (Number.isFinite(targetPage)) {
        host.goToPage(targetPage, 'pointer');
        return;
      }
    }
  }
  if (host.mode === 'action' || host.isLink(button)) {
    host.toggleOwn(button, index, value);
    host.emit('action', { value, index, button });
    host.emitInteraction(
      host.splitMenu && index === 0 ? 'split' : 'action',
      value,
      index,
      'pointer',
      button.hasAttribute('data-private'),
    );
    host.runHandler(button, index, value);
    return;
  }
  const first = host
    .selectables()
    .find((item) => sameValue(host.buttonValue(item), value));
  if (first === button && host.toggle(value)) host.offerUndo(button);
}
