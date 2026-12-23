import type { PropertyValues } from 'lit';
import { WAR_SIZES,enumOr } from '../../base/variants.js';
import { VERTICAL_ALIGNS } from './spinner-constants.js';
import type { SpinnerHost } from './spinner-host.js';
import { parseLength } from './spinner-shared.js';
import { syncButton } from './spinner-button-anchor.js';
import { emitUsage, syncCover } from './spinner-cover-diagnostics.js';
import { syncMessageTimer, syncTimer } from './spinner-frames-drawing.js';
import { handleSettle } from './spinner-messages-render-state.js';
import { syncAnchor, syncPortalPlacement, syncService, syncActive } from './spinner-portal-service.js';
import { setSemantics } from './spinner-role-semantics.js';
import { syncStage, syncPersist } from './spinner-stage-persistence.js';
import { syncStallTimer, listenForEscape, syncFocus, syncAnnounce } from './spinner-stall-cancel-focus.js';
import { applyOutcome } from './spinner-tasks-retry.js';
import { syncSchedule, syncCancel, syncSlowHint } from './spinner-timers-escalation.js';

/** Executes updated for WarSpinner. */
export function updated(host: SpinnerHost, changed: PropertyValues): void {
  handleRunSpinnerSyncs(host, changed);
  if (changed.has('name')) syncService(host);
  if (changed.has('determinate')) {
    if (host.reportedMode !== undefined && host.reportedMode !== host.determinate)
      host.emit('modechange', { determinate: host.determinate });
    host.reportedMode = host.determinate;
  }
  if (changed.has('currentStage') || changed.has('stages')) syncStage(host);
  if (changed.has('outcome') || changed.has('outcomeStamp'))
    applyOutcome(host);
  if (
    changed.has('active') ||
    changed.has('presented') ||
    changed.has('timeout') ||
    changed.has('escalation') ||
    changed.has('escalationSteps') ||
    !host.scheduled
  ) {
    host.scheduled = true;
    syncSchedule(host);
  }
  if (changed.has('retryable') || changed.has('maxRetries')) applyOutcome(host);
  syncSpinnerPersistAndTimers(host, changed);
}

/** Runs the sync steps that follow every spinner update. */
function handleRunSpinnerSyncs(host: SpinnerHost, changed: PropertyValues): void {
  if (host.settleFrom !== undefined) {
    handleSettle(host, host.settleFrom);
    host.settleFrom = undefined;
  }
  if (
    changed.has('active') ||
    changed.has('presented') ||
    changed.has('name') ||
    !host.hasUpdatedOnce
  )
    syncActive(host);
  syncCover(host);
  syncAnchor(host);
  syncButton(host);
  syncPortalPlacement(host);
  syncCancel(host, changed);
  syncFocus(host, changed);
  syncSlowHint(host, changed);
  syncStallTimer(host, changed);
  listenForEscape(host, host.cancelVisible);
  syncAnnounce(host);
  emitUsage(host);
  host.hasUpdatedOnce = true;
}

/** Persists the state, restores a saved detail and rearms the frame and message timers. */
function syncSpinnerPersistAndTimers(host: SpinnerHost, changed: PropertyValues): void {
  syncPersist(host, changed);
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
    syncTimer(host);
  if (
    changed.has('messages') ||
    changed.has('messageInterval') ||
    changed.has('presented') ||
    changed.has('paused') ||
    changed.has('outcome') ||
    !host.hasUpdatedOnce
  )
    syncMessageTimer(host);
}

/** Executes setHostVar for WarSpinner. */
export function setHostVar(host: SpinnerHost, name: string, value: string | undefined): void {
  if (value !== undefined) {
    host.style?.setProperty(name, value);
    host.portalHost?.style.setProperty(name, value);
    host.hostVars.add(name);
  } else if (host.hostVars.delete(name)) {
    host.style?.removeProperty(name);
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
  setHostVar(host, '--war-spinner-size', relative ? undefined : length);
  setHostVar(host, '--war-spinner-relative-size', relative ? length : undefined);
  setHostVar(host, '--war-spinner-gap', parseLength(host.labelGap));
  setHostVar(host, 
    '--war-spinner-valign',
    host.inline ? enumOr(host.verticalAlign, VERTICAL_ALIGNS, undefined) : undefined,
  );
}

/** Executes applySemantics for WarSpinner. */
export function applySemantics(host: SpinnerHost): void {
  host.writingRole = true;
  try {
    setSemantics(host);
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
