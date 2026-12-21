import { clamp } from '../../base/variants.js';
import { observeResize } from './reliability.js';
import type { WarCollapseToggleDetail } from './collapse-types.js';
import type { CollapseHost } from './collapse-host.js';

/** Computes previewLines for WarCollapse. */
export function previewLines(host: CollapseHost): number {
  return typeof host.lines === 'number' && host.lines > 0
    ? Math.floor(clamp(host.lines, 1, 100))
    : 0;
}

/** Computes preview for WarCollapse. */
export function preview(host: CollapseHost): boolean {
  return host.previewLines > 0 && host.orientation === 'vertical';
}

/** Executes updatePreview for WarCollapse. */
export function updatePreview(host: CollapseHost): void {
  if (!host.autoToggle || !host.preview) return;
  const content =
    host.renderRoot.querySelector<HTMLElement>('[part=content]');
  if (!content) return;
  const height = parseFloat(
    host.ownerDocument.defaultView?.getComputedStyle(content).lineHeight ??
      '',
  );
  if (Number.isFinite(height) && height > 0) {
    host.overflows = content.scrollHeight > host.previewLines * height + 1;
  }
}

/** Executes observePreview for WarCollapse. */
export function observePreview(host: CollapseHost): void {
  host.stopPreview?.();
  host.stopPreview = undefined;
  if (!host.isConnected || !host.preview || !host.autoToggle) return;
  const content = host.renderRoot.querySelector('[part=content]');
  if (content)
    host.stopPreview = observeResize(content, () => host.updatePreview());
  host.updatePreview();
}

/** Executes measure for WarCollapse. */
export function measure(host: CollapseHost, element: HTMLElement | null): number {
  if (!element) return 0;
  const rect = element.getBoundingClientRect();
  return host.orientation === 'horizontal' ? rect.width : rect.height;
}

/** Computes animationDuration for WarCollapse. */
export function animationDuration(host: CollapseHost): number {
  const reduce =
    host.motion === 'reduce' ||
    (host.motion !== 'full' &&
      host.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches);
  return reduce || host.animation === 'none'
    ? 0
    : clamp(host.duration, 0, 5000, 200);
}

/** Animates the panel to its new state and settles it; false when superseded. */
export async function applyMotion(host: CollapseHost, detail: WarCollapseToggleDetail): Promise<boolean> {
  host.stopMotionWatch?.();
  host.stopMotionWatch = undefined;
  host.running?.cancel();
  host.running = undefined;
  const duration = host.animationDuration;
  const panel = host.renderRoot.querySelector<HTMLElement>('[part=panel]');
  const content =
    host.renderRoot.querySelector<HTMLElement>('[part=content]');
  if (panel && content && panel.animate && duration) {
    const from = host.beforeHeight;
    const to = detail.open ? host.measure(content) : 0;
    const keyframes = host.keyframes(from, to, detail.open);
    let effect: Animation;
    try {
      effect = panel.animate(keyframes, { duration, easing: host.easing });
    } catch {
      effect = panel.animate(keyframes, { duration, easing: 'ease' });
    }
    host.running = effect;
    if (detail.open && host.autoHeight && host.animation === 'height') {
      host.stopMotionWatch = observeResize(content, () => {
        if (
          host.running === effect &&
          effect.effect instanceof KeyframeEffect
        ) {
          effect.effect.setKeyframes(
            host.keyframes(from, host.measure(content), true),
          );
        }
      });
    }
    try {
      await effect.finished;
    } catch {
      return false;
    }
    if (host.running !== effect) return false;
    host.stopMotionWatch?.();
    host.stopMotionWatch = undefined;
    host.running = undefined;
  }
  return resolveMotion(host, detail);
}

/** Settles the open state after a motion and emits the toggle events; false when superseded. */
async function resolveMotion(host: CollapseHost, detail: WarCollapseToggleDetail): Promise<boolean> {
  if (host.open !== detail.open) return false;
  host.revealed = detail.open;
  if (!detail.open && !host.keepMounted) host.mounted = false;
  await host.updateComplete;
  if (!host.isConnected || host.open !== detail.open) return false;
  host.saveOpen();
  host.syncHash(detail);
  host.emit('toggle', detail);
  host.emit('collapse-change', { ...detail, id: host.id });
  if (detail.source !== 'property')
    host.emit('collapse-interaction', {
      open: detail.open,
      source: detail.source,
    });
  return true;
}

/** Executes keyframes for WarCollapse. */
export function keyframes(host: CollapseHost, from: number, to: number, open: boolean): Keyframe[] {
  const enter = open ? 0 : 1;
  const exit = open ? 1 : 0;
  const dimension = host.orientation === 'horizontal' ? 'width' : 'height';
  const geometry = [
    { [dimension]: `${from}px`, overflow: 'clip' },
    { [dimension]: `${to}px`, overflow: 'clip' },
  ];
  if (host.animation === 'height') return geometry;
  const transform =
    host.animation === 'slide'
      ? 'translateY(-0.5rem)'
      : host.animation === 'scale'
        ? 'scale(0.97)'
        : 'none';
  return [
    { ...geometry[0], opacity: enter, transform: open ? transform : 'none' },
    { ...geometry[1], opacity: exit, transform: open ? 'none' : transform },
  ];
}

export { applyMotion as runMotion };
