import { valueAt, fromRawValue, shiftPoints } from './range-slider-model.js';
import { applyMagnetSnap } from '../slider/slider-model.js';
import { getRangeSliderHost } from './range-slider-host.js';
import { WarRangeSliderBaseForm } from './range-slider-base-form.js';

/** Pointer dragging and touch handling of the range slider. */
export abstract class WarRangeSliderBasePointer extends WarRangeSliderBaseForm {
  private get showInvalid(): boolean {
    return (
      this.invalid || (this.errors.length > 0 && (this.touched || !!this.error))
    );
  }
  // ---- interaction ---------------------------------------------------------

  private thumbs(): HTMLElement[] {
    return [...this.renderRoot.querySelectorAll<HTMLElement>('.thumb')];
  }
  private get locked(): boolean {
    const host = getRangeSliderHost(this);
    return (
      this.disabled ||
      host.disabledByForm ||
      this.readOnly ||
      this.busy ||
      this.loading
    );
  }
  private get flipped(): boolean {
    const rtl = this.orientation === 'horizontal' && this.direction === 'rtl';
    return this.reverse !== rtl;
  }
  private rawAt(event: { clientX: number; clientY: number }): number {
    const host = getRangeSliderHost(this);
    const track = this.renderRoot.querySelector('.track')!;
    const box = track.getBoundingClientRect();
    const vertical = this.orientation === 'vertical';
    let ratio = vertical
      ? (box.bottom - event.clientY) / (box.height || 1)
      : (event.clientX - box.left) / (box.width || 1);
    if (vertical ? this.reverse : this.flipped) ratio = 1 - ratio;
    const { min, max } = host.shownBounds;
    const raw = valueAt(
      Math.max(0, Math.min(1, ratio)),
      min,
      max,
      this.scale,
      this.scaleExponent,
      this.scaleFn,
    );
    return this.magnetize(raw);
  }
  private magnetize(raw: number): number {
    const host = getRangeSliderHost(this);
    if (!this.magnet || !this.marks) return raw;
    const { min, max } = host.bounds;
    return applyMagnetSnap(
      raw,
      this.marks.map((rawValue) => ({ rawValue, label: '' })),
      this.magnetRadius ?? (max - min) / 25,
    ).value;
  }
  private readonly onPointerDown = (event: PointerEvent): void => {
    const host = getRangeSliderHost(this);
    if (this.locked || event.button > 0) return;
    this.touch();
    const target = event.target as HTMLElement;
    const thumb = target.closest<HTMLElement>('.thumb');
    const raw = this.rawAt(event);
    const all = !thumb && this.dragRange && target.classList.contains('fill');
    if (!thumb && !all) {
      if (this.allowAdd && this.addThumb(fromRawValue(raw, this.type))) return;
      if (!this.trackClick) return;
    }
    event.preventDefault();
    if (thumb) host.active = Number(thumb.dataset['index']);
    else if (!all)
      host.active = host.points.reduce(
        (best, p, i) =>
          Math.abs(p - raw) < Math.abs(host.points[best]! - raw) ||
          (p === host.points[best] && raw > p)
            ? i
            : best,
        0,
      );
    host.dragging = { all, start: raw, from: [...host.points] };
    host.send('input-start', host.detail(host.active, 'pointer'));
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    if (!thumb && !all) host.move(host.active, raw, 'track');
    this.thumbs()[host.active]?.focus({ preventScroll: true });
    this.requestUpdate();
  };
  private readonly onPointerMove = (event: PointerEvent): void => {
    const host = getRangeSliderHost(this);
    const drag = host.dragging;
    if (!drag) return;
    const raw = this.rawAt(event);
    if (drag.all) {
      const next = shiftPoints(drag.from, raw - drag.start, host.rules);
      if (host.setPoints(next))
        host.send('input', host.detail(host.active, 'pointer'));
      return;
    }
    host.move(host.active, raw, 'pointer');
    this.thumbs()[host.active]?.focus({ preventScroll: true });
  };
  private readonly onPointerEnd = (event: PointerEvent): void => {
    const host = getRangeSliderHost(this);
    const drag = host.dragging;
    if (!drag) return;
    host.dragging = null;
    if (event.type === 'pointercancel') host.setPoints(drag.from);
    else host.commit('pointer');
    host.send('input-end', host.detail(host.active, 'pointer'));
    this.requestUpdate();
  };
  private touch(): void {
    const host = getRangeSliderHost(this);
    host.touchedFlag = true;
    if (this.loadFormatter && !host.lazyRequested) {
      host.lazyRequested = true;
      void this.loadFormatter().then(
        (format) => {
          host.lazyFormat = format;
          this.requestUpdate();
        },
        (error: unknown) => host.fail(error),
      );
    }
  }
}
