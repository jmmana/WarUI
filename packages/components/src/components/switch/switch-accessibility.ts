import { stateOf } from './switch-state.js';
import type { SwitchHost } from './switch-host.js';
import { getSwitchInternals } from './switch-internals.js';

/** Joined text of the elements named by an id attribute. */
export function referencedText(host: SwitchHost, attribute: string): string {
  const root = host.getRootNode() as Partial<Document>;
  return (host.getAttribute(attribute) ?? '')
    .split(/\s+/)
    .map((id) => (id ? root.getElementById?.(id)?.textContent?.trim() : ''))
    .filter(Boolean)
    .join(' ');
}

/** Name from aria-label, aria-labelledby, an associated <label>, then `label`. */
export function accessibleName(host: SwitchHost): string {
  return (
    host.referencedText('aria-labelledby') ||
    host.getAttribute('aria-label')?.trim() ||
    host.textContent?.trim() ||
    ''
  );
}

/** Executes stateText for WarSwitch. */
export function stateText(host: SwitchHost): string {
  return host.msg(
    host.state === 'on'
      ? 'switchOn'
      : host.state === 'off'
        ? 'switchOff'
        : 'switchMixed',
  );
}

/** Executes describe for WarSwitch. */
export function describe(host: SwitchHost): string {
  return [
    `${host.accessibleName}: ${host.stateText()}`,
    host.description,
    host.reason,
    host.error,
    host.referencedText('aria-describedby'),
  ]
    .filter(Boolean)
    .join('. ');
}

/** Executes itemInfo for WarSwitch. */
export function itemInfo(host: SwitchHost): { name: string; value: string; position: number; size: number } {
  const items = (host.group ? host.members() : [host]).filter(
    (m) => !m.hidden && !m.hasAttribute('data-filtered-out'),
  );
  return {
    name: host.accessibleName,
    value: host.state,
    position: items.indexOf(host) + 1,
    size: items.length,
  };
}

/** Executes keyMap for WarSwitch. */
export function keyMap(host: SwitchHost): { key: string; action: string }[] {
  const keys = host.keymap.split(',').map((k) => k.trim().toLowerCase());
  const list: { key: string; action: string }[] = [];
  if (keys.includes('space')) list.push({ key: 'Space', action: 'toggle' });
  if (keys.includes('enter') && host.enterToggles)
    list.push({ key: 'Enter', action: 'toggle' });
  if (keys.includes('arrows'))
    list.push(
      { key: 'ArrowRight', action: host.rtl ? 'off' : 'on' },
      { key: 'ArrowLeft', action: host.rtl ? 'on' : 'off' },
    );
  if (host.shortcut) list.push({ key: host.shortcut, action: 'toggle' });
  if (host.showOnFocus) list.push({ key: 'Escape', action: 'dismiss' });
  list.push({ key: 'Tab', action: 'move focus' });
  return list;
}

/** Computes keyboardAlternatives for WarSwitch. */
export function keyboardAlternatives(host: SwitchHost): { pointer: string; keyboard: string }[] {
  const toggle =
    host.keyMap().find((k) => k.action === 'toggle')?.key ??
    'ArrowLeft / ArrowRight';
  const list = [{ pointer: 'click', keyboard: toggle }];
  if (host.draggable || host.flickVelocity > 0)
    list.push({ pointer: 'drag or flick', keyboard: toggle });
  if (host.holdToToggle)
    list.push({ pointer: 'press and hold', keyboard: toggle });
  return list;
}

/** Executes announce for WarSwitch. */
export function announce(host: SwitchHost, message: string): void {
  const internals = getSwitchInternals(host);
  if (host.announceLevel === 'off' || !message) return;
  internals.announceQueue.push(message);
  clearTimeout(internals.announceTimer);
  internals.announceTimer = setTimeout(() => {
    const queue = internals.announceQueue.splice(0);
    host.announcement =
      queue.length > 1
        ? `${queue.at(-1)} (${queue.length})`
        : (queue[0] ?? '');
    host.emit('announce', { message: host.announcement });
  }, 100);
}

/** Executes describeChanges for WarSwitch. */
export function describeChanges(host: SwitchHost): string {
  const internals = getSwitchInternals(host);
  const before = internals.seen ?? stateOf(internals.baseline ?? host.model);
  internals.seen = host.state;
  const summary =
    before === host.state
      ? host.msg('switchNoChange')
      : host.msg('switchChanged', {
          name: host.accessibleName,
          from: before,
          to: host.state,
        });
  host.announce(summary);
  return summary;
}

/** Computes changeSummary for WarSwitch. */
export function changeSummary(host: SwitchHost): string {
  const internals = getSwitchInternals(host);
  const before = internals.seen ?? stateOf(internals.baseline ?? host.model);
  return before === host.state ? '' : `${before} → ${host.state}`;
}

/** Executes announceState for WarSwitch. */
export function announceState(host: SwitchHost, kind: 'reset' | 'change'): void {
  if (host.announceLevel === 'off' || host.shadowRoot?.activeElement) return;
  const state = host.msg(
    host.state === 'on'
      ? 'switchOn'
      : host.state === 'off'
        ? 'switchOff'
        : 'switchMixed',
  );
  const text =
    kind === 'reset' ? host.msg('switchReset', { state }) : state;
  host.announcement =
    host.announceLevel === 'verbose'
      ? `${host.accessibleName}: ${text}`
      : text;
  host.emit('announce', { message: host.announcement });
}
