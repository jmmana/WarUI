import { html,nothing } from 'lit';
import type { WarDataListA11yReport } from './a11y.js';
import { auditItems,bindingId,isCharacterShortcut,itemRoleFor,parseBinding } from './a11y.js';
import { ITEM_SELECTOR } from './data-list-constants.js';
import type { DataListHost } from './data-list-host.js';
import { treeActive } from './data-list-scroll-grouping-persist.js';
import { queryActive } from './data-list-swipe-checkboxes.js';

/** Executes announce for WarDataList. */
export function announce(host: DataListHost, message: string, politeness: 'polite' | 'assertive' = 'polite',): void {
  host.announcer.debounce = host.announcementDebounce;
  host.announcer.disabled = host.disableAnnouncements;
  host.announcer.announce(message, politeness);
  clearTimeout(host.liveTimer);
  host.liveTimer = setTimeout(
    () => {
      const out = host.announcer.flush(Date.now(), true);
      if (!out) return;
      if (out.politeness === 'assertive') host.liveAssertive = out.message;
      else host.liveText = out.message;
      host.event('announce', out);
      host.requestUpdate();
    },
    Math.min(host.announcementDebounce, 50),
  );
}

/** Executes announceStates for WarDataList. */
export function emitStates(host: DataListHost): void {
  if (host.lastDataState !== host.dataState) {
    const was = host.lastDataState;
    host.lastDataState = host.dataState;
    if (host.dataState === 'loading')
      host.announce(host.resolveMessage('loading'));
    else if (host.dataState === 'ready' && was === 'loading')
      host.announce(host.resolveMessage('loaded'));
    else if (host.dataState === 'error')
      host.announce(host.resolveMessage('error'), 'assertive');
  }
  if (
    host.announceFilterResults &&
    queryActive(host) &&
    host.lastResultCount !== host.lastAnnouncedResults
  ) {
    host.lastAnnouncedResults = host.lastResultCount;
    host.announce(
      host.resolveMessage('filter.results', { count: host.lastResultCount }),
    );
  }
}

/** Executes registerShortcut for WarDataList. */
export function registerShortcut(host: DataListHost, binding: string, action: () => void): boolean {
  const parsed = parseBinding(binding);
  const id = bindingId(parsed);
  if (host.disableCharacterKeyShortcuts && isCharacterShortcut(parsed))
    return false;
  if (host.customShortcuts.has(id))
    host.event('shortcutConflict', { binding: id });
  host.customShortcuts.set(id, { binding: parsed, action });
  return true;
}

/** Executes showKeyboardHelp for WarDataList. */
export function showKeyboardHelp(host: DataListHost, open = true): void {
  host.helpOpen = open;
  host.requestUpdate();
}

/** Executes helpView for WarDataList. */
export function helpView(host: DataListHost) {
  if (!host.helpOpen) return nothing;
  const entries = [...host.customShortcuts.keys()];
  const rows = [
    ['ArrowUp / ArrowDown', 'Move focus'],
    ['Home / End', 'First / last item'],
    ['Space', 'Select'],
    ...Object.entries(host.keymap ?? {}).map(([action, binding]) => [
      binding,
      action,
    ]),
    ...entries.map((id) => [id, 'Custom']),
  ];
  return html`<div
    class="keyboard-help"
    role="dialog"
    aria-label="Keyboard shortcuts"
  >
    <table>
      <tbody>
        ${rows.map(
          ([keys, label]) =>
            html`<tr>
              <th scope="row">${keys}</th>
              <td>${label}</td>
            </tr>`,
        )}
      </tbody>
    </table>
    <button type="button" @click=${() => host.showKeyboardHelp(false)}>
      Close
    </button>
  </div>`;
}

/** Executes runA11yCheck for WarDataList. */
export function handleRunA11yCheck(host: DataListHost): WarDataListA11yReport {
  const items = [
    ...(host.shadowRoot?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []),
  ].map((el) => {
    const rect = el.getBoundingClientRect();
    return {
      role: el.getAttribute('role'),
      name: el.getAttribute('aria-label') ?? el.textContent ?? '',
      tabindex: el.getAttribute('tabindex'),
      width: rect.width,
      height: rect.height,
      label: el.getAttribute('data-index') ?? '',
    };
  });
  const report = auditItems(items, { expectRole: getItemRoleName(host) });
  report.issues.forEach((issue) => host.event('a11yIssue', issue));
  return report;
}

/** Executes itemRoleName for WarDataList. */
export function getItemRoleName(host: DataListHost): string {
  return treeActive(host) ? 'treeitem' : itemRoleFor(host.ariaRole);
}
