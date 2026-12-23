import type { DividerHost } from './divider-host.js';
import { getCustomStates } from '../../functions/form/get-custom-states.js';

/** Executes showTooltip for WarDivider. */
export function showTooltip(host: DividerHost): void {
  if (!host.tooltip || host.tooltipOpen) return;
  host.tooltipOpen = true;
  host.ownerDocument.addEventListener('keydown', host.onDocumentKey);
}

/** Executes hideTooltip for WarDivider. */
export function hideTooltip(host: DividerHost): void {
  host.ownerDocument.removeEventListener('keydown', host.onDocumentKey);
  host.tooltipOpen = false;
}

/** Handles onDocumentKey callback for WarDivider. */
export function onDocumentKey(host: DividerHost, event: KeyboardEvent): void {
  if (event.key !== 'Escape' || !host.tooltipOpen) return;
  host.hideTooltip();
  host.emit('divider-key', { key: 'Escape', action: 'dismiss-tooltip' });
}

/** Handles onKeydown callback for WarDivider. */
export function onKeydown(host: DividerHost, event: KeyboardEvent): void {
  if (event.isComposing || event.defaultPrevented) return;
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const key = event.key === ' ' ? 'Space' : event.key;
  if (key !== 'Enter' && key !== 'Space') return;
  const target = event.target;
  const control =
    target instanceof HTMLElement && target.classList.contains('toggle')
      ? 'toggle'
      : target instanceof HTMLElement && target.classList.contains('action')
        ? 'action'
        : undefined;
  if (!control) return;
  // A held key must not repeat the action.
  if (event.repeat) {
    event.preventDefault();
    return;
  }
  host.emit('divider-key', { key, action: control });
}

/** Handles onFocusIn callback for WarDivider. */
export function onFocusIn(host: DividerHost): void {
  if (host.showOnFocus) host.showTooltip();
}

/** Handles onFocusOut callback for WarDivider. */
export function onFocusOut(host: DividerHost, event: FocusEvent): void {
  const next = event.relatedTarget;
  if (!(next instanceof Node) || !host.shadowRoot?.contains(next))
    host.hideTooltip();
}

/** Executes toggle for WarDivider. */
export function toggle(host: DividerHost, force?: boolean): boolean {
  if (!host.collapsible) return host.expanded;
  const next = typeof force === 'boolean' ? force : !host.expanded;
  if (next === host.expanded) return next;
  host.expanded = next;
  host.emit('divider-toggle', { expanded: next });
  host.emit('divider-interaction', { type: 'toggle', expanded: next });
  const name = host.accessibleName || host.labelText;
  host.announce(
    host.formatMessage(next ? 'dividerExpanded' : 'dividerCollapsed', {
      name,
    }),
  );
  return next;
}

/** Executes triggerAction for WarDivider. */
export function triggerAction(host: DividerHost): void {
  if (host.action) host.activate();
}

/** Executes syncState for WarDivider. */
export function syncState(host: DividerHost): void {
  const states = [host.labelled ? 'labelled' : 'empty'];
  if (host.collapsible) states.push(host.expanded ? 'expanded' : 'collapsed');
  host.setAttribute('data-state', states.join(' '));
  const set = getCustomStates(host.internals);
  if (set) {
    try {
      for (const name of ['empty', 'labelled', 'expanded', 'collapsed'])
        if (states.includes(name)) set.add(name);
        else set.delete(name);
    } catch {
      /* :state() unsupported in host environment */
    }
  }
}

/** Handles onTooltip callback for WarDivider. */
export function onTooltip(host: DividerHost, event: Event): void {
  const slot = event.target as HTMLSlotElement;
  host.tooltip = slot
    .assignedNodes()
    .map((node) => node.textContent ?? '')
    .join('')
    .trim();
}

/** Handles onSlot callback for WarDivider. */
export function onSlot(host: DividerHost): void {
  host.hasSlotted = [...host.childNodes].some(
    (node) =>
      (node instanceof Element &&
        node.slot !== 'icon' &&
        node.slot !== 'action') ||
      (node.nodeType === 3 && (node.textContent ?? '').trim() !== ''),
  );
}

/** Handles onToggle callback for WarDivider. */
export function onToggle(host: DividerHost): void {
  host.toggle();
}

/** Handles activate callback for WarDivider. */
export function activate(host: DividerHost): void {
  host.emit('divider-action', {});
  host.emit('divider-interaction', { type: 'action' });
  host.announce(
    host.formatMessage('dividerActionActivated', {
      action: host.action ?? host.formatMessage('dividerAction'),
    }),
  );
}
