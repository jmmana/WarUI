/** Group sum: `aggregate` makes `value` the sum of the badges inside a container. */
import type { WarBadge } from '../war-badge.js';

const MAX_COUNT = 1_000_000_000;

interface AggregateHost {
  aggregate: string | undefined;
  localName: string;
  unbindAggregate: (() => void) | undefined;
  disposables: Set<() => void>;
  setValue(raw: number, reason: 'aggregate'): boolean;
  emitWarning(message: string): void;
}

const internals = (host: WarBadge) => host as unknown as AggregateHost;

function resolveContainer(host: WarBadge): Element | undefined {
  const h = internals(host);
  const selector = String(h.aggregate ?? '').trim();
  if (!selector) return undefined;
  try {
    const root = host.getRootNode() as Document | ShadowRoot;
    return root.querySelector(selector) ?? undefined;
  } catch {
    h.emitWarning(`invalid aggregate selector "${selector}" ignored.`);
    return undefined;
  }
}

function sumChildren(host: WarBadge, box: Element): number {
  let sum = 0;
  for (const child of box.querySelectorAll<WarBadge>(host.localName)) {
    if (child === host || child.hasAttribute('aggregate')) continue;
    const amount = Number(child.getAttribute('value'));
    if (Number.isFinite(amount) && amount > 0) sum += Math.round(amount);
    if (sum >= MAX_COUNT) return MAX_COUNT;
  }
  return sum;
}

/** Binds the summed value of the badges inside a container to this badge. */
export function syncAggregate(host: WarBadge): void {
  const h = internals(host);
  h.unbindAggregate?.();
  h.unbindAggregate = undefined;
  if (!h.aggregate) return;
  const update = (): void => {
    const box = resolveContainer(host);
    h.setValue(box ? sumChildren(host, box) : 0, 'aggregate');
  };
  update();
  const box = resolveContainer(host);
  const View = host.ownerDocument.defaultView?.MutationObserver;
  if (!box || !View) return;
  const observer = new View(update);
  observer.observe(box, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['value', 'aggregate'],
  });
  const cleanup = (): void => {
    observer.disconnect();
    h.unbindAggregate = undefined;
    h.disposables.delete(cleanup);
  };
  h.unbindAggregate = cleanup;
  h.disposables.add(cleanup);
}

export { syncAggregate as bindAggregate };
