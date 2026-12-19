import type { WarToastSecurityEventType } from './toast-store-types.js';
import type { WarToastAction } from './toast-store-options.js';
import type { WarToastDebugToast } from './toast-store-config.js';
import { templates } from './toast-registry.js';
import { warnToast } from './toast-warnings.js';
import { createToastFormatters, type WarToastFormatters } from './toast-i18n.js';
import { isSafeUrl, sanitizeHtml } from './toast-security.js';
import type { WarToastContent, WarToastRenderer, WarToastSecurityEvent } from './toast-store-types.js';
import type { WarToastOptions, WarToastPatch } from './toast-store-options.js';
import type { Item, WarToastClock, WarToastDebugState, WarToasterConfig, WarToastTestMode, WarToastTimerEventType, WarToastTimingStep } from './toast-store-config.js';
import { systemClock } from './toast-registry.js';
import type { ToasterStoreHost } from './toast-store-host.js';
import type { ToasterStore } from './toast-store-class.js';

/** Executes onSecurity for ToasterStore. */
export function onSecurity(host: ToasterStoreHost, listener: (event: WarToastSecurityEvent) => void): () => void {
  host.securityListeners.add(listener);
  return () => host.securityListeners.delete(listener);
}

/** Executes secure for ToasterStore. */
export function secure(host: ToasterStoreHost, type: WarToastSecurityEventType, detail: unknown, id?: string,): void {
  for (const listener of host.securityListeners)
    try {
      listener({ type, detail, id });
    } catch (error) {
      warnToast('WT-W011', `a security listener failed (${String(error)}).`);
    }
}

/** Executes prepare for ToasterStore. */
export function prepare(host: ToasterStoreHost, content: WarToastContent, options: WarToastOptions,): WarToastContent {
  const mode = options.contentMode ?? host.config.contentMode;
  if (mode !== 'html' || typeof content !== 'string') return content;
  const custom =
    options.sanitize !== undefined ? options.sanitize : host.config.sanitize;
  if (custom === null) {
    host.secure('sanitize-missing', content, options.id);
    warnToast('WT-W004', 'html mode needs a sanitizer; showing text.');
    return content;
  }
  try {
    let markup = content;
    if (custom) {
      const output = custom(content);
      if (typeof output !== 'string') {
        if (!(output instanceof Node))
          throw new TypeError('a sanitizer returns a string or a Node');
        return output;
      }
      markup = output;
    }
    const { node, removed } = sanitizeHtml(markup, {
      trustedTypesPolicyName: host.config.trustedTypesPolicyName,
      allowedSchemes: host.config.allowedUrlSchemes,
    });
    if (removed.length) host.secure('sanitized', removed, options.id);
    return node;
  } catch (error) {
    host.secure('sanitize-error', error, options.id);
    host.config.onSanitizeError?.(error);
    warnToast(
      'WT-W010',
      `the sanitizer failed (${String(error)}); showing text.`,
    );
    return content;
  }
}

/** Executes auditOptions for ToasterStore. */
export function auditOptions(host: ToasterStoreHost, options: WarToastOptions): void {
  if (options.style)
    warnToast('WT-S001', 'the "style" option writes inline styles.');
  if (options.contentMode === 'html' && options.sanitize)
    warnToast('WT-S002', 'a custom sanitizer is in use.');
  for (const action of [options.action, ...(options.actions ?? [])])
    if (action?.href?.toLowerCase().startsWith('http:'))
      warnToast('WT-S003', `the action link "${action.href}" is not https.`);
}

/** Executes rendererFor for ToasterStore. */
export function rendererFor(host: ToasterStoreHost, options: WarToastPatch): WarToastRenderer | undefined {
  if (options.render) return options.render;
  const template = options.template;
  if (typeof template === 'function') return template;
  if (typeof template === 'string') {
    const found = templates.get(template);
    if (!found) warnToast('WT-W006', `no template named \"${template}\".`);
    return found;
  }
  return undefined;
}

/** Executes vetActions for ToasterStore. */
export function vetActions(host: ToasterStoreHost, options: WarToastPatch): WarToastPatch {
  const vet = (action: WarToastAction | undefined) => {
    if (
      !action?.href ||
      isSafeUrl(action.href, host.config.allowedUrlSchemes)
    )
      return action;
    host.secure('blocked-url', action.href, options.id);
    warnToast('WT-W005', `blocked the action link \"${action.href}\".`);
    return { ...action, href: undefined };
  };
  if (!options.action && !options.actions) return options;
  const next = { ...options };
  if (options.action) next.action = vet(options.action);
  if (options.actions) next.actions = options.actions.map((a) => vet(a)!);
  return next;
}

/** Computes clock for ToasterStore. */
export function clock(host: ToasterStoreHost): WarToastClock {
  return host.config.clock ?? systemClock;
}

/** Computes formatters for ToasterStore. */
export function formatters(host: ToasterStoreHost): WarToastFormatters {
  return createToastFormatters(
    host.config.locale ?? 'en',
    host.config.formatters,
  );
}

/** Executes isReducedMotion for ToasterStore. */
export function isReducedMotion(host: ToasterStoreHost): boolean {
  const test = host.testMode();
  if (test && test.reducedMotion !== 'system') return test.reducedMotion;
  const mode = host.config.reducedMotion;
  if (mode === 'always') return true;
  if (mode === 'never') return false;
  return (
    typeof matchMedia === 'function' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Executes getTimingTrace for ToasterStore. */
export function getTimingTrace(host: ToasterStoreHost, id: string): readonly WarToastTimingStep[] {
  return host.traces.get(id) ?? [];
}

/** Executes testMode for ToasterStore. */
export function testMode(host: ToasterStoreHost): WarToastTestMode | undefined {
  const input = host.config.testMode;
  if (!input) return undefined;
  return {
    animations: 'instant',
    reducedMotion: 'system',
    ...(input === true ? {} : input),
  };
}

/** Executes motionDelay for ToasterStore. */
export function motionDelay(host: ToasterStoreHost, ms: number): number {
  const test = host.testMode();
  if (test && test.animations !== 'normal') return 0;
  return host.isReducedMotion() ? 0 : ms;
}

/** Executes getDebugState for ToasterStore. */
export function getDebugState(host: ToasterStoreHost): WarToastDebugState {
  let timers = 0;
  const toasts: WarToastDebugToast[] = [];
  for (const item of host.items.values()) {
    timers += [item.timer, item.phase, item.expiry].filter(
      (t) => t !== undefined,
    ).length;
    toasts.push({
      id: item.snapshot.id,
      state: item.snapshot.state,
      type: item.snapshot.type,
      pauseReasons: [...item.paused],
      remaining: host.getRemaining(item.snapshot.id),
    });
  }
  return {
    id: host.id,
    toasts,
    queued: toasts.filter((t) => t.state === 'queued').length,
    timers,
    historyEntries: host.history.get().length,
    announcementsPending: host.announcer.pending,
  };
}

/** Executes timer for ToasterStore. */
export function timer(host: ToasterStoreHost, type: WarToastTimerEventType, item: Item): void {
  host.config.onTimer?.({
    type,
    id: item.snapshot.id,
    remaining: item.remaining,
    at: host.clock.now(),
  });
}

/** Executes configure for ToasterStore. */
export function configure(host: ToasterStoreHost, config: Partial<WarToasterConfig>): void {
  Object.assign(host.config, config);
  if (config.history !== undefined) host.history.configure(config.history);
  host.applyAnnounce(config.announce);
  if (config.restore) host.restoreToasts();
  host.promote();
}

/** Executes mount for ToasterStore. */
export function mount(host: ToasterStoreHost): () => void {
  host.mounts++;
  host.promote();
  return () => {
    host.mounts--;
  };
}
