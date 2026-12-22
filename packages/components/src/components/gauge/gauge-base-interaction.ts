import type * as Interact from './features/interact.js';
import { clamp, snap } from './gauge-core.js';
import type { WarGaugeValueDetail } from './gauge-types.js';
import { getGaugeHost } from './gauge-host.js';
import { GaugeBaseMotion } from './gauge-base-motion.js';

/** Pointer and keyboard interaction of the gauge. */
export abstract class GaugeBaseInteraction extends GaugeBaseMotion {
  /** Shrinks or grows the readout so it fits the hole of the dial. @exception default-path */
  private fit(width?: number): void {
    const host = getGaugeHost(this);
    if (!host.autoFitText) return;
    const value = this.renderRoot.querySelector<HTMLElement>('[part~="value"]');
    const plot = this.renderRoot.querySelector<HTMLElement>('[part~="plot"]');
    if (!value || !plot) return;
    const room = (width ?? plot.clientWidth) * 0.55;
    let size = host.maxFontSize;
    value.style.setProperty('font-size', `${size}px`);
    const needed = value.scrollWidth;
    if (needed > room && needed > 0)
      size = Math.max(host.minFontSize, Math.floor((size * room) / needed));
    value.style.setProperty('font-size', `${size}px`);
  }


  /* ---------- interaction ---------- */

  private get editable(): boolean {
    const host = getGaugeHost(this);
    return host.interactive && !host.disabled && !host.readOnly;
  }


  private commit(value: number, kind: 'input' | 'change'): void {
    const host = getGaugeHost(this);
    const { min, max } = host.domain;
    const next = clamp(snap(value, host.step, min), min, max);
    const changed = next !== host.value;
    host.value = next;
    if (changed) {
      this.emit<WarGaugeValueDetail>('input', { value: next });
      this.emit<number>('value-change', next);
    }
    if (kind === 'change')
      this.emit<WarGaugeValueDetail>('change', { value: next });
  }


  private readonly onPointerDown = (event: PointerEvent) =>
    this.feature<typeof Interact>('interact')?.down(this, event);


  private readonly onPointerMove = (event: PointerEvent) =>
    this.feature<typeof Interact>('interact')?.move(this, event);


  private readonly onPointerUp = () =>
    this.feature<typeof Interact>('interact')?.up(this);


  private cancelDrag(): void {
    const host = getGaugeHost(this);
    if (host.dragStart === undefined) return;
    const start = host.dragStart;
    host.value = start;
    host.dragStart = undefined;
    this.emit<WarGaugeValueDetail>('input', { value: start });
    this.emit<number | null>('value-change', start);
  }


  private readonly onKeyDown = (event: KeyboardEvent) => {
    const host = getGaugeHost(this);
    if (event.key === 'Escape') return this.cancelDrag();
    if (host.clickable && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      return this.activate();
    }
    if (!this.editable) return;
    this.feature<typeof Interact>('interact')?.key(this, event);
  };


  private activate(): void {
    const host = getGaugeHost(this);
    if (host.clickable && !host.disabled)
      this.emit<WarGaugeValueDetail>('activate', { value: host.value });
  }
}
