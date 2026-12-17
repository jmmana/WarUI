import { isFullyObscured, obscureShift } from './toast-focus.js';
import { getToastTransition, resolveToastKeyframes, type WarToastDirection } from './toast-transitions.js';
import type { ToasterHost } from './toaster-host.js';
import type { WarToaster } from './war-toaster.js';

/** Executes scheduleObscureCheck for WarToaster. */
export function scheduleObscureCheck(host: ToasterHost): void {
  if (!host.avoidFocusObscuring) return;
  const view = host.ownerDocument.defaultView;
  if (!view?.requestAnimationFrame) return;
  if (host.obscureFrame !== undefined)
    view.cancelAnimationFrame(host.obscureFrame);
  host.obscureFrame = view.requestAnimationFrame(() => {
    host.obscureFrame = undefined;
    host.checkObscured();
  });
}

/** Executes checkObscured for WarToaster. */
export function checkObscured(host: ToasterHost): void {
  const target = host.ownerDocument.activeElement;
  const region =
    host.shadowRoot?.querySelector<HTMLElement>('[part="region"]');
  const hasToasts = host.hasFocusable();
  if (
    !target ||
    !region ||
    target === host ||
    host.contains(target) ||
    !hasToasts
  ) {
    host.clearObscure();
    return;
  }
  const regionBox = host.getBoundingClientRect();
  const box = region.getBoundingClientRect();
  const area = box.width > 0 ? box : regionBox;
  const hit = target.getBoundingClientRect();
  if (!isFullyObscured(hit, area)) {
    host.clearObscure();
    return;
  }
  const strategy = host.obscureStrategy;
  if (strategy === 'collapse') host.collapsed = true;
  else if (strategy === 'offset') {
    const shift = obscureShift(
      hit,
      area,
      host.ownerDocument.defaultView?.innerHeight ?? 0,
    );
    host.style.setProperty('--war-toaster-avoid-shift', `${shift}px`);
  } else host.setAttribute('data-avoid', 'flip');
  host.obscureActive = true;
  host.dispatchEvent(
    new CustomEvent('war-toaster-obscure-avoided', {
      bubbles: true,
      composed: true,
      detail: { strategy, target },
    }),
  );
}

/** Executes clearObscure for WarToaster. */
export function clearObscure(host: ToasterHost): void {
  if (!host.obscureActive) return;
  host.obscureActive = false;
  host.removeAttribute('data-avoid');
  host.style.removeProperty('--war-toaster-avoid-shift');
}

/** Executes travelDirection for WarToaster. */
export function travelDirection(host: ToasterHost): WarToastDirection {
  if (host.position.endsWith('start')) return 'start';
  if (host.position.endsWith('end')) return 'end';
  return host.position.startsWith('top') ? 'up' : 'down';
}

/** Runs enter/exit keyframe and FLIP reorder animations for a single toast element. */
function animateToastElement(host: ToasterHost, element: HTMLElement, box: DOMRect | undefined, custom: boolean, reduced: boolean, reorder: boolean, reorderMs: number, phaseMs: { enter: number; exit: number }): void {
  const id = element.dataset['toastId']!;
  const state = element.dataset['state'] ?? '';
  const before = host.toastStates.get(id);
  host.toastStates.set(id, state);
  if (typeof element.animate !== 'function') return;
  if (custom && before !== state && (state === 'entering' || state === 'exiting')) {
    const phase = state === 'entering' ? 'enter' : 'exit';
    const frames = resolveToastKeyframes(host.transition, phase, host.travelDirection(), reduced);
    if (frames)
      element.animate([...frames], {
        duration: phaseMs[phase],
        easing: 'ease',
        fill: phase === 'exit' ? 'forwards' : 'none',
      });
  }
  const from = host.toastPositions.get(id);
  if (!reorder || !from || !box || reorderMs <= 0 || element.hasAttribute('data-swiping')) return;
  const dx = from.x - box.left;
  const dy = from.y - box.top;
  if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
  host.layoutStats.writes += 1;
  element.animate(
    [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
    { duration: reorderMs, easing: host.reorderEasing ?? 'ease' },
  );
}

/** Executes runMotion for WarToaster. */
export function runMotion(host: ToasterHost): void {
  const elements = [
    ...(host.shadowRoot?.querySelectorAll<HTMLElement>(
      '[part~="toast"][data-toast-id]',
    ) ?? []),
  ];
  const custom = getToastTransition(host.transition) !== undefined;
  host.toggleAttribute('data-custom-transition', custom);
  const reduced = host.bound?.isReducedMotion() ?? false;
  const reorder = host.reorderTransition && !reduced;
  const style = getComputedStyle(host);
  const token = Number.parseFloat(
    style.getPropertyValue('--war-toast-duration-reorder'),
  );
  const reorderMs = Number.isFinite(token)
    ? token
    : (host.reorderDuration ?? 200);
  // Read phase: every measurement happens before the first write.
  const phaseMs = {
    enter:
      Number.parseFloat(
        style.getPropertyValue('--war-toast-duration-enter'),
      ) ||
      (host.enterDuration ?? 150),
    exit:
      Number.parseFloat(
        style.getPropertyValue('--war-toast-duration-exit'),
      ) ||
      (host.exitDuration ?? 150),
  };
  const boxes = reorder
    ? elements.map((el) => el.getBoundingClientRect())
    : [];
  host.layoutStats.batches += 1;
  host.layoutStats.reads += boxes.length;
  for (const [index, element] of elements.entries())
    animateToastElement(host, element, boxes[index], custom, reduced, reorder, reorderMs, phaseMs);
  const alive = new Set(
    elements.map((element) => element.dataset['toastId']!),
  );
  for (const id of host.toastStates.keys())
    if (!alive.has(id)) host.toastStates.delete(id);
}

/** Executes updated for WarToaster. */
export function updated(host: ToasterHost): void {
  host.runMotion();
  host.applyTheme();
  host.focusAlerts();
  for (const [name, value] of [
    ['--war-toast-duration-enter', host.enterDuration],
    ['--war-toast-duration-exit', host.exitDuration],
  ] as const)
    if (value !== undefined) host.style.setProperty(name, `${value}ms`);
  if (host.topLayer && host.showPopover && !host.matches(':popover-open')) {
    host.popover = 'manual';
    host.showPopover();
  }
  const stamped = (host.bound?.getSnapshot() ?? []).some(
    (toast) => toast.showRelativeTime && toast.timestamp !== undefined,
  );
  if (stamped && host.stampTicker === undefined)
    host.stampTicker = setInterval(
      () => host.requestUpdate(),
      Math.max(250, host.relativeTimeRefresh),
    );
  else if (!stamped && host.stampTicker !== undefined) {
    clearInterval(host.stampTicker);
    host.stampTicker = undefined;
  }
  const ticking =
    host.progress !== 'none' &&
    (host.bound?.getSnapshot() ?? []).some(
      (toast) => toast.state !== 'queued' && Number.isFinite(toast.duration),
    );
  if (ticking && host.ticker === undefined)
    host.ticker = setInterval(() => host.requestUpdate(), 100);
  else if (!ticking && host.ticker !== undefined) {
    clearInterval(host.ticker);
    host.ticker = undefined;
  }
}
