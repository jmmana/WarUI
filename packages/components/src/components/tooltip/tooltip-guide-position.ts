import { autoUpdate, computePosition, flip, offset, shift } from '@floating-ui/dom';
import { numberOr } from './tooltip-guide-state.js';
import { type TooltipGuideHost, getTooltipGuideInternals } from './tooltip-guide-internals.js';
import { getPanel, getPopover } from './tooltip-guide-target.js';

/** Runs the stopPositioning step of the guide. */
export function stopPositioning(host: TooltipGuideHost): void {
  const internals = getTooltipGuideInternals(host);
    internals.positionEpoch++;
    internals.untrack?.();
    internals.untrack = undefined;
    internals.positionReference = undefined;
    internals.positionLayer = undefined;
  }

/** Runs the syncPosition step of the guide. */
export function syncPosition(host: TooltipGuideHost): void {
  const internals = getTooltipGuideInternals(host);
    const panel = getPanel(host);
    const beacon = host.renderRoot.querySelector<HTMLElement>('[part=beacon]');
    const spotlight =
      host.renderRoot.querySelector<HTMLElement>('[part=spotlight]');
    const target = internals.target;
    const floating = internals.visible
      ? panel
      : beacon && !beacon.hidden
        ? beacon
        : null;
    getPopover(host, spotlight, !!target && internals.visible && !!host.spotlight && !host.nudge);
    getPopover(host, panel, !!target && internals.visible);
    if (!target || !floating) {
      beacon?.removeAttribute('data-positioned');
      panel?.removeAttribute('data-positioned');
      stopPositioning(host);
      return;
    }
    if (target === internals.positionReference && floating === internals.positionLayer)
      return;
    stopPositioning(host);
    internals.positionReference = target;
    internals.positionLayer = floating;
    const epoch = internals.positionEpoch;
    const update = () => {
      const position = (layer: HTMLElement, marker: boolean) =>
        placeLayer(host, target, layer, marker, epoch);
      if (beacon && !beacon.hidden) position(beacon, true);
      if (panel && internals.visible) position(panel, false);
      if (spotlight && internals.visible && host.spotlight)
        paintSpotlight(host, spotlight, target);
    };
    internals.untrack = autoUpdate(target, floating, update, {
      animationFrame: true,
      layoutShift: true,
    });
  }

/** Computes and applies the floating position of one layer next to the target. */
export function placeLayer(host: TooltipGuideHost, target: HTMLElement, layer: HTMLElement, marker: boolean, epoch: number): void {
  const internals = getTooltipGuideInternals(host);
  void computePosition(target, layer, {
      strategy: 'fixed',
      placement: marker ? 'right-start' : 'top',
      middleware: [offset(marker ? 4 : 9), flip(), shift({ padding: 8 })],
    }).then(
      ({ x, y }) => {
        if (epoch !== internals.positionEpoch) return;
        layer.style.left = `${x}px`;
        layer.style.top = `${y}px`;
        layer.setAttribute('data-positioned', '');
      },
      () => {},
    );
}

/** Runs the paintSpotlight step of the guide. */
export function paintSpotlight(host: TooltipGuideHost, veil: HTMLElement, target: HTMLElement): void {
    const view = host.ownerDocument.defaultView;
    if (!view) return;
    const bounds = target.getBoundingClientRect();
    const width = view.innerWidth;
    const height = view.innerHeight;
    const padding = Math.min(
      80,
      numberOr(
        typeof host.spotlight === 'object' ? host.spotlight.padding : undefined,
        6,
      ),
    );
    const x = Math.max(0, Math.min(width, bounds.left - padding));
    const right = Math.max(x, Math.min(width, bounds.right + padding));
    const y = Math.max(0, Math.min(height, bounds.top - padding));
    const bottom = Math.max(y, Math.min(height, bounds.bottom + padding));
    const regions = [
      [0, 0, width, y],
      [0, bottom, width, height - bottom],
      [0, y, x, bottom - y],
      [right, y, width - right, bottom - y],
    ];
    const layers = veil.querySelectorAll<HTMLElement>('[data-shade]');
    for (const [
      index,
      [left, top, regionWidth, regionHeight],
    ] of regions.entries()) {
      const layer = layers[index];
      if (layer)
        layer.style.cssText = `left:${left}px;top:${top}px;width:${regionWidth}px;height:${regionHeight}px`;
    }
  }
