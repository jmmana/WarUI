import { stacks } from './sheet-stacks.js';
import type * as Persistence from './features/persistence.js';
import type { WarBottomSheetDetent } from './sheet-geometry.js';
import type { WarBottomSheetState, WarBottomSheetReason, WarBottomSheetOutcome, WarBottomSheetResult, WarBottomSheetSnapResult } from './sheet-types.js';
import type { BottomSheetHost } from './sheet-host.js';
import type { WarBottomSheet } from './war-bottom-sheet.js';

/** Computes state for WarBottomSheet. */
export function getState(host: BottomSheetHost): WarBottomSheetState {
  return host.phase;
}

/** Computes detents for WarBottomSheet. */
export function getDetents(host: BottomSheetHost): WarBottomSheetDetent[] {
  return host.resolved.map((detent) => ({ ...detent }));
}

/** Computes height for WarBottomSheet. */
export function getHeight(host: BottomSheetHost): number {
  return host.lastHeight;
}

/** Computes sessionId for WarBottomSheet. */
export function getSessionId(host: BottomSheetHost): number {
  return host.session;
}

/** Computes stackDepth for WarBottomSheet. */
export function getStackDepth(host: BottomSheetHost): number {
  return (stacks.get(host.ownerDocument)?.indexOf(host) ?? -1) + 1;
}

/** Executes openSheet for WarBottomSheet. */
export function openSheet(host: BottomSheetHost, reason: WarBottomSheetReason = 'programmatic',): Promise<WarBottomSheetOutcome> {
  return host.handleValue(true, reason, 'method');
}

/** Executes closeSheet for WarBottomSheet. */
export function closeSheet(host: BottomSheetHost, reason: WarBottomSheetReason = 'programmatic',): Promise<WarBottomSheetOutcome> {
  return host.handleValue(false, reason, 'method');
}

/** Executes toggleSheet for WarBottomSheet. */
export function toggleSheet(host: BottomSheetHost, reason: WarBottomSheetReason = 'programmatic',): Promise<WarBottomSheetOutcome> {
  const next = !(host.pendingRequest?.next ?? host.isTarget);
  return host.handleValue(next, reason, 'method');
}

/** Executes show for WarBottomSheet. */
export function renderValue(host: BottomSheetHost, reason?: WarBottomSheetReason): Promise<WarBottomSheetOutcome> {
  return host.openSheet(reason);
}

/** Executes hide for WarBottomSheet. */
export function closeValue(host: BottomSheetHost, reason?: WarBottomSheetReason): Promise<WarBottomSheetOutcome> {
  return host.closeSheet(reason);
}

/** Executes openForResult for WarBottomSheet. */
export function openForResult(host: BottomSheetHost, data?: unknown): Promise<WarBottomSheetResult> {
  const result = new Promise<WarBottomSheetResult>((resolve) =>
    host.resultWaiters.push(resolve),
  );
  host.sessionData = data === undefined ? undefined : structuredClone(data);
  void host.openSheet();
  return result;
}

/** Executes completeWith for WarBottomSheet. */
export function isCompleteWith(host: BottomSheetHost, value: unknown, sessionId = host.session): boolean {
  if (sessionId !== host.session || !host.isTarget) return false;
  host.result = { cancelled: false, value };
  void host.handleValue(false, 'complete', 'method');
  return true;
}

/** Executes snapshot for WarBottomSheet. */
export function getSnapshot(host: BottomSheetHost): { sessionId: number; data: unknown } {
  return {
    sessionId: host.session,
    data:
      host.sessionData === undefined
        ? undefined
        : structuredClone(host.sessionData),
  };
}

/** Executes snapTo for WarBottomSheet. */
export function getSnapTo(host: BottomSheetHost, target: string | number): WarBottomSheetSnapResult {
  const detent =
    typeof target === 'number'
      ? host.resolved[target]
      : host.resolved.find((entry) => entry.id === target);
  if (!host.isTarget) return { ok: false, reason: 'closed' };
  if (!detent) return { ok: false, reason: 'unknown' };
  if (detent.disabled) return { ok: false, reason: 'disabled' };
  host.applySettle(detent);
  return { ok: true };
}

/** Executes refresh for WarBottomSheet. */
export function updateValue(host: BottomSheetHost): void {
  host.applyLayout();
}

/** Executes scrollBodyTo for WarBottomSheet. */
export function updateBodyTo(host: BottomSheetHost, target: number | string): boolean {
  const body = host.body;
  if (!body) return false;
  if (typeof target === 'number') {
    const max = Math.max(0, body.scrollHeight - body.clientHeight);
    body.scrollTop = Math.min(max, Math.max(0, target));
  } else {
    const marker = host.querySelector<HTMLElement>(
      `[data-war-marker="${CSS.escape(target)}"],#${CSS.escape(target)}`,
    );
    if (!marker) return false;
    body.scrollTop +=
      marker.getBoundingClientRect().top - body.getBoundingClientRect().top;
  }
  host.handleBodyScroll();
  return true;
}

/** Executes push for WarBottomSheet. */
export function applyValue(host: BottomSheetHost, panel: string): boolean {
  if (!host.getPanelElement(panel) || panel === host.panel) return false;
  host.panelHistory.push(host.panel);
  host.setPanel(panel);
  return true;
}

/** Executes back for WarBottomSheet. */
export function isBack(host: BottomSheetHost): boolean {
  const previous = host.panelHistory.pop();
  if (previous === undefined) return false;
  host.setPanel(previous);
  return true;
}

/** Executes next for WarBottomSheet. */
export function isNext(host: BottomSheetHost): boolean {
  const panels = host.getPanels;
  const index = panels.findIndex(
    (element) => element.dataset.warPanel === host.panel,
  );
  const fields = panels[index]?.querySelectorAll<HTMLInputElement>(
    'input,select,textarea',
  );
  for (const field of fields ?? []) if (!field.reportValidity()) return false;
  const following = panels[index + 1]?.dataset.warPanel;
  return following ? host.push(following) : false;
}

/** Executes skip for WarBottomSheet. */
export function isSkip(host: BottomSheetHost): boolean {
  const panels = host.getPanels;
  const index = panels.findIndex(
    (element) => element.dataset.warPanel === host.panel,
  );
  if (!panels[index]?.hasAttribute('data-war-skippable')) return false;
  const following = panels[index + 1]?.dataset.warPanel;
  return following ? host.push(following) : false;
}

/** Executes run for WarBottomSheet. */
export async function handleValue<T>(host: BottomSheetHost, work: () => Promise<T>): Promise<T | undefined> {
  if (host.pending) return undefined;
  host.pending = true;
  try {
    const value = await work();
    host.error = '';
    return value;
  } catch (error) {
    host.error = error instanceof Error ? error.message : String(error);
    return undefined;
  } finally {
    host.pending = false;
  }
}

/** Executes extendSession for WarBottomSheet. */
export function isExtendSession(host: BottomSheetHost, milliseconds: number): boolean {
  if (host.isExpired || !host.expiresAt) return false;
  host.expiresAt += milliseconds;
  return true;
}

/** Executes resetPreference for WarBottomSheet. */
export function applyPreference(host: BottomSheetHost): void {
  host.feature<typeof Persistence>('persistence')?.clearSnap(host as unknown as WarBottomSheet);
}
