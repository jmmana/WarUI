import { type Entry, getHub } from './tooltip-reliability-registry.js';
import { type ReliabilityHost, getReliabilityInternals } from './tooltip-reliability-internals.js';
import { isHidden } from './tooltip-reliability-timing.js';

/** Runs the watch step of the reliability state. */
export function syncTargetWatch(host: ReliabilityHost, kind: 'resize' | 'intersect', element: Element, callback: (entry: Entry) => void) {
  const internals = getReliabilityInternals(host);
    const view = host.host.ownerDocument.defaultView;
    if (!view) return undefined;
    const stop = getHub(view, kind, host.host.sharedObservers).watch(
      element,
      callback,
    );
    if (!stop) return undefined;
    const wrapped = () => {
      internals.watchers.delete(wrapped);
      stop();
    };
    internals.watchers.add(wrapped);
    return wrapped;
  }

/** Runs the syncLazy step of the reliability state. @exception default-path */
export function syncLazy(host: ReliabilityHost): void {
  const internals = getReliabilityInternals(host);
    if (internals.materialised || internals.stopLazy) return;
    if (host.host.getState().open) return host.materialise();
    internals.stopLazy = syncTargetWatch(host, 'intersect', host.host, (entry) => {
      if (!entry.isIntersecting) return;
      internals.stopLazy?.();
      internals.stopLazy = undefined;
      host.materialise();
    });
    if (!internals.stopLazy) host.materialise();
  }

/** Runs the syncResize step of the reliability state. @exception default-path */
export function syncResize(host: ReliabilityHost): void {
  const internals = getReliabilityInternals(host);
    const mode = host.host.resizeMode;
    const target =
      mode === 'viewport'
        ? host.host.ownerDocument.documentElement
        : mode === 'container'
          ? host.host.parentElement
          : null;
    if (target === (internals.resizeTarget ?? null)) return;
    internals.stopResize?.();
    internals.stopResize = undefined;
    internals.resizeTarget = target ?? undefined;
    internals.size = { width: -1, height: -1 };
    if (!target) return;
    internals.stopResize = syncTargetWatch(host, 'resize', target, (entry) => {
      const { width, height } = entry.contentRect ?? { width: 0, height: 0 };
      if (host.paused || isHidden(host) || (width <= 0 && height <= 0)) {
        internals.hiddenSkips++;
        return;
      }
      if (width === internals.size.width && height === internals.size.height) {
        internals.resizeSkipped++;
        return;
      }
      internals.size = { width, height };
      internals.resizes++;
      host.schedule('resize', () => {
        const minimum = Number(host.host.minSize);
        internals.compact = minimum > 0 && width < minimum;
        syncCompact(host);
        if (host.host.getState().open) host.host.refreshPosition();
      });
    });
  }

/** Runs the syncCompact step of the reliability state. @exception default-path */
export function syncCompact(host: ReliabilityHost): void {
  const internals = getReliabilityInternals(host);
    host.setAttr(
      host.host.renderRoot.querySelector('[part~=tooltip]'),
      'data-compact',
      internals.compact ? '' : null,
    );
  }
