import { accessibleName } from './tooltip-accessibility.js';
import type {
  WarTooltipDescription,
  WarTooltipKey,
  WarTooltipKeyboardAlternative,
} from './tooltip-accessibility.js';
import { milliseconds } from './tooltip-geometry.js';
import type { TooltipHost } from './tooltip-host.js';
import type { WarTooltipPositionDetail } from './tooltip-integration.js';
import { getTooltipInternals } from './tooltip-internals.js';
import { hasDismissal, applyOpenRequest, hasTrigger } from './tooltip-opening.js';
import { syncText } from './tooltip-text-sync.js';
import type { WarTooltipStats } from './tooltip-types.js';
import type { WarTooltip } from './war-tooltip.js';

/** Executes updateData for WarTooltip. */
export function updateData(host: TooltipHost, patch: Partial< Pick< WarTooltip, | 'content' | 'value' | 'title' | 'type' | 'unit' | 'loading' | 'context' | 'chartPoints' > >,): number {
  const internals = getTooltipInternals(host);
  const allowed = [
    'content',
    'value',
    'title',
    'type',
    'unit',
    'loading',
    'context',
    'chartPoints',
  ];
  return internals.rel.queue(
    Object.fromEntries(
      Object.entries(patch).filter(([key]) => allowed.includes(key)),
    ),
  );
}

/** Executes destroy for WarTooltip. */
export function applyDestroy(host: TooltipHost): void {
  const internals = getTooltipInternals(host);
  internals.rel.restoreFocus();
  if (host.isConnected) host.remove();
  else host.disconnectedCallback();
  internals.rel.dispose();
  internals.asyncLoader = undefined;
  internals.asyncContent = '';
  internals.asyncError = '';
  internals.cachedContent = undefined;
  internals.chartPoint = undefined;
}

/** Executes position for WarTooltip. */
export function getPosition(host: TooltipHost): WarTooltipPositionDetail | null {
  host.refreshPosition();
  return host.getState().position;
}

/** Executes getStats for WarTooltip. */
export function getStats(host: TooltipHost): WarTooltipStats {
  const internals = getTooltipInternals(host);
  return { opens: internals.stats.opens, byCause: { ...internals.stats.byCause } };
}

/** Executes showFeedback for WarTooltip. */
export function applyFeedback(host: TooltipHost, message = host.localize.message('tooltipFeedbackCopied'),): boolean {
  const internals = getTooltipInternals(host);
  if (host.pattern !== 'feedback' || !host.isConnected) return false;
  if (!host.hasUpdated) {
    void host.updateComplete.then(() => {
      if (host.isConnected) host.showFeedback(message);
    });
    return true;
  }
  if (typeof message !== 'string' || !message.trim()) return false;
  internals.feedback = message;
  syncText(host);
  if (!internals.visible && !applyOpenRequest(host, true, 'api')) {
    internals.feedback = '';
    syncText(host);
    return false;
  }
  internals.rel.clock.clearTimeout(internals.feedbackTimer);
  internals.feedbackTimer = internals.rel.clock.setTimeout(
    () => {
      applyOpenRequest(host, false, 'api');
    },
    milliseconds(host.feedbackDuration, 1500),
  );
  host.requestUpdate();
  return true;
}

/** Executes loadContent for WarTooltip. */
export async function loadContent(host: TooltipHost, loader?: (signal: AbortSignal) => Promise<string>,): Promise<string> {
  const internals = getTooltipInternals(host);
  if (loader && loader !== internals.asyncLoader) {
    internals.asyncLoader = loader;
    internals.cachedContent = undefined;
  }
  if (!internals.asyncLoader) return internals.asyncContent;
  if (host.cache && internals.cachedContent !== undefined) {
    internals.asyncContent = internals.cachedContent;
    internals.asyncError = '';
    host.loading = false;
    syncText(host);
    return internals.asyncContent;
  }
  internals.loadController?.abort();
  const controller = (internals.loadController = new AbortController());
  const revision = ++internals.loadRevision;
  internals.asyncError = '';
  host.loading = true;
  host.requestUpdate();
  syncText(host);
  try {
    const value = await internals.asyncLoader(controller.signal);
    if (revision !== internals.loadRevision || controller.signal.aborted)
      return internals.asyncContent;
    internals.asyncContent = String(value ?? '');
    if (host.cache) {
      internals.cachedContent = internals.asyncContent;
    }
    internals.asyncError = '';
    return internals.asyncContent;
  } catch (error) {
    if (revision !== internals.loadRevision || controller.signal.aborted)
      return internals.asyncContent;
    internals.asyncError =
      error instanceof Error && error.message
        ? error.message
        : host.localize.message('tooltipLoadFailed');
    host.emit('content-error', { message: internals.asyncError });
    return '';
  } finally {
    if (revision === internals.loadRevision) {
      host.loading = false;
      internals.loadController = undefined;
      host.requestUpdate();
      syncText(host);
    }
  }
}

/** Executes retry for WarTooltip. */
export async function applyRetry(host: TooltipHost): Promise<boolean> {
  const internals = getTooltipInternals(host);
  const hadFailures = internals.rel.hadFailures;
  internals.rel.reset();
  if (!internals.asyncLoader) {
    if (!hadFailures) return false;
    host.requestUpdate();
    await host.updateComplete;
    return !internals.rel.hadFailures;
  }
  internals.cachedContent = undefined;
  await host.loadContent();
  return internals.asyncError === '';
}

/** Executes describe for WarTooltip. */
export function getDescription(host: TooltipHost): WarTooltipDescription {
  const internals = getTooltipInternals(host);
  return {
    role: host.interactive ? 'dialog' : 'tooltip',
    name: accessibleName(internals.listener ?? internals.source),
    description: internals.description?.textContent ?? '',
    text: internals.text,
  };
}

/** Computes keymap for WarTooltip. */
export function getKeymap(host: TooltipHost): readonly WarTooltipKey[] {
  const keys: WarTooltipKey[] = [];
  const entry = (key: string, action: string, text: string) =>
    keys.push({ key, action, description: host.localize.message(text) });
  if (hasTrigger(host, 'focus') || hasTrigger(host, 'longpress'))
    entry('Tab', 'focus', 'tooltipKeyFocus');
  if (hasTrigger(host, 'click')) {
    entry('Enter', 'toggle', 'tooltipKeyToggle');
    entry('Space', 'toggle', 'tooltipKeyToggle');
  }
  if (hasDismissal(host, 'escape'))
    entry('Escape', 'dismiss', 'tooltipKeyEscape');
  return keys;
}

/** Computes keyboardAlternatives for WarTooltip. */
export function getKeyboardAlternatives(host: TooltipHost): readonly WarTooltipKeyboardAlternative[] {
  const list: WarTooltipKeyboardAlternative[] = [];
  const entry = (pointer: string, key: string, text: string) =>
    list.push({ pointer, key, description: host.localize.message(text) });
  if (hasTrigger(host, 'hover')) entry('hover', 'Tab', 'tooltipAltHover');
  if (hasTrigger(host, 'longpress'))
    entry('longpress', 'Tab', 'tooltipAltLongPress');
  if (
    hasTrigger(host, 'click') ||
    (host.touch === 'tap' && !hasTrigger(host, 'manual'))
  )
    entry('tap', 'Enter', 'tooltipAltTap');
  return list;
}
