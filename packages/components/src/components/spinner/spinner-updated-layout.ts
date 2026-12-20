import type { PropertyValues } from 'lit';
import { WAR_SIZES,enumOr } from '../../base/variants.js';
import { VERTICAL_ALIGNS } from './spinner-constants.js';
import type { SpinnerHost } from './spinner-host.js';
import { parseLength } from './spinner-shared.js';

/** Executes updated for WarSpinner. */
export function updated(host: SpinnerHost, changed: PropertyValues): void {
  runSpinnerSyncs(host, changed);
  if (changed.has('name')) host.syncService();
  if (changed.has('determinate')) {
    if (host.reportedMode !== undefined && host.reportedMode !== host.determinate)
      host.emit('modechange', { determinate: host.determinate });
    host.reportedMode = host.determinate;
  }
  if (changed.has('currentStage') || changed.has('stages')) host.syncStage();
  if (changed.has('outcome') || changed.has('outcomeStamp'))
    host.armOutcome();
  if (
    changed.has('active') ||
    changed.has('presented') ||
    changed.has('timeout') ||
    changed.has('escalation') ||
    changed.has('escalationSteps') ||
    !host.scheduled
  ) {
    host.scheduled = true;
    host.syncSchedule();
  }
  if (changed.has('retryable') || changed.has('maxRetries')) host.armOutcome();
  syncSpinnerPersistAndTimers(host, changed);
}

/** Runs the sync steps that follow every spinner update. */
function runSpinnerSyncs(host: SpinnerHost, changed: PropertyValues): void {
  if (host.settleFrom !== undefined) {
    host.settle(host.settleFrom);
    host.settleFrom = undefined;
  }
  if (
    changed.has('active') ||
    changed.has('presented') ||
    changed.has('name') ||
    !host.hasUpdatedOnce
  )
    host.syncActive();
  host.syncCover();
  host.syncAnchorTracking();
  host.syncButton();
  host.syncPortal();
  host.syncCancel(changed);
  host.syncFocus(changed);
  host.syncSlowHint(changed);
  host.syncStallTimer(changed);
  host.listenForEscape(host.cancelVisible);
  host.syncAnnounce();
  host.warnUsage();
  host.hasUpdatedOnce = true;
}

/** Persists the state, restores a saved detail and rearms the frame and message timers. */
function syncSpinnerPersistAndTimers(host: SpinnerHost, changed: PropertyValues): void {
  host.syncPersist(changed);
  if (host.restoreDetail) {
    const detail = host.restoreDetail;
    host.restoreDetail = undefined;
    host.emit('restore', detail);
  }
  if (
    changed.has('type') ||
    changed.has('frames') ||
    changed.has('frameInterval') ||
    changed.has('spinning') ||
    changed.has('paused') ||
    changed.has('active') ||
    changed.has('presented') ||
    changed.has('src') ||
    changed.has('determinate') ||
    changed.has('segments')
  )
    host.syncTimer();
  if (
    changed.has('messages') ||
    changed.has('messageInterval') ||
    changed.has('presented') ||
    changed.has('paused') ||
    changed.has('outcome') ||
    !host.hasUpdatedOnce
  )
    host.syncMessageTimer();
}

/** Executes setHostVar for WarSpinner. */
export function setHostVar(host: SpinnerHost, name: string, value: string | undefined): void {
  if (value !== undefined) {
    host.style.setProperty(name, value);
    host.portalHost?.style.setProperty(name, value);
    host.hostVars.add(name);
  } else if (host.hostVars.delete(name)) {
    host.style.removeProperty(name);
    host.portalHost?.style.removeProperty(name);
  }
}

/** Executes applyLayout for WarSpinner. */
export function applyLayout(host: SpinnerHost): void {
  const size = typeof host.size === 'string' ? host.size.trim() : '';
  const length = (WAR_SIZES as readonly string[]).includes(size)
    ? undefined
    : parseLength(size);
  if (length === undefined && !(WAR_SIZES as readonly string[]).includes(size))
    host.size = 'md';
  const relative = length?.endsWith('%') === true;
  host.toggleAttribute('data-relative', relative);
  host.setHostVar('--war-spinner-size', relative ? undefined : length);
  host.setHostVar('--war-spinner-relative-size', relative ? length : undefined);
  host.setHostVar('--war-spinner-gap', parseLength(host.labelGap));
  host.setHostVar(
    '--war-spinner-valign',
    host.inline ? enumOr(host.verticalAlign, VERTICAL_ALIGNS, undefined) : undefined,
  );
}

/** Executes applySemantics for WarSpinner. */
export function applySemantics(host: SpinnerHost): void {
  host.writingRole = true;
  try {
    host.writeSemantics();
  } finally {
    host.writingRole = false;
  }
}

/** Executes resolveLabelledBy for WarSpinner. */
export function resolveLabelledBy(host: SpinnerHost): string {
  const raw = (host.ariaLabelledby ?? '').trim();
  if (!raw) {
    if (host.observedLabelIds !== '') {
      host.labelObserver?.disconnect();
      host.observedLabelIds = '';
    }
    return '';
  }
  const ids = raw.split(/\s+/).filter(Boolean);
  const root = host.getRootNode() as Document | ShadowRoot;
  const elements: Element[] = [];
  for (const id of ids) {
    const target =
      (typeof root.getElementById === 'function'
        ? root.getElementById(id)
        : null) ?? host.ownerDocument.getElementById(id);
    if (target) elements.push(target);
  }
  const signature = ids.join(' ');
  if (signature !== host.observedLabelIds && typeof MutationObserver === 'function') {
    host.labelObserver?.disconnect();
    host.observedLabelIds = signature;
    if (elements.length > 0) {
      host.labelObserver ??= new MutationObserver(() => {
        host.requestUpdate();
      });
      for (const el of elements) {
        host.labelObserver.observe(el, {
          characterData: true,
          childList: true,
          subtree: true,
        });
      }
    }
  }
  return elements
    .map((el) => el.textContent?.trim() ?? '')
    .filter(Boolean)
    .join(' ');
}
