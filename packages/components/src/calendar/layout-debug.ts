import type { LayoutReport } from './layout-report.js';
import { WarCalendar } from './war-calendar.js';

/**
 * Optional layout debug overlay. Importing and calling `enableLayoutDebug()`
 * registers it; the shell never imports this module, so production bundles
 * that do not use it do not contain it. The overlay is absolutely positioned,
 * ignores pointer events and makes no network requests.
 */
export function enableLayoutDebug(): void {
  WarCalendar.registerDebugOverlay((root) => {
    const doc = root.ownerDocument;
    const overlay = doc.createElement('div');
    overlay.className = 'war-calendar__debug';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.style.cssText =
      'position:absolute;inset:0;pointer-events:none;z-index:10;font:11px/1.3 monospace;overflow:hidden';
    root.append(overlay);
    return {
      update(report: LayoutReport) {
        overlay.replaceChildren();
        for (const region of root.querySelectorAll<HTMLElement>('[data-region]')) {
          const box = doc.createElement('div');
          box.style.cssText = `position:absolute;inset-inline-start:${region.offsetLeft}px;inset-block-start:${region.offsetTop}px;inline-size:${region.offsetWidth}px;block-size:${region.offsetHeight}px;outline:1px dashed currentColor;outline-offset:-1px;box-sizing:border-box`;
          box.textContent = `${region.dataset.region ?? ''} ${region.offsetHeight}px`;
          overlay.append(box);
        }
        const badge = doc.createElement('div');
        badge.style.cssText =
          'position:absolute;inset-block-end:0;inset-inline-start:0;padding:0.25rem;background:Canvas;color:CanvasText;border:1px solid currentColor';
        badge.textContent = [
          `${report.sizing} ${Math.round(report.root.width)}x${Math.round(report.root.height)} bp:${report.breakpoint ?? '-'}`,
          ...report.warnings.map((w) => `warning: ${w}`),
        ].join(' | ');
        overlay.append(badge);
      },
      dispose() {
        overlay.remove();
      },
    };
  });
}
