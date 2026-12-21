import type { Surface } from './war-color-picker-base-internals.js';
import { clamp, normalize } from './color.js';
import { features, type PickerHost } from './features.js';
import { WarColorPickerBaseValue } from './war-color-picker-base-value.js';

/** Pointer and keyboard gestures of the color picker. */
export abstract class WarColorPickerBaseGestures extends WarColorPickerBaseValue {
  protected begin(event: PointerEvent, panel: Surface): void {
    if (this.disabled || this.readonly || event.button > 0 || this.gesture)
      return;
    event.preventDefault();
    const target = event.currentTarget as HTMLElement;
    (
      this.shadowRoot?.querySelector<HTMLElement>(
        `[data-surface="${panel}"]`,
      ) ?? target
    ).focus();
    target.setPointerCapture?.(event.pointerId);
    this.gesture = {
      start: { ...this.color },
      target,
      panel,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    this.move(event);
  }

  /** Updates the color while a pointer drag is in progress. @exception default-path */
  protected readonly move = (event: PointerEvent) => {
    const gesture = this.gesture;
    if (
      !gesture ||
      event.pointerId !== gesture.pointerId ||
      this.disabled ||
      this.readonly
    )
      return;
    const rect = gesture.target.getBoundingClientRect();
    const held =
      this.axisLockModifier === 'Shift'
        ? event.shiftKey
        : this.axisLockModifier === 'Alt'
          ? event.altKey
          : false;
    let cx = event.clientX,
      cy = event.clientY;
    if (!held) gesture.lock = undefined;
    else {
      const dx = cx - gesture.x,
        dy = cy - gesture.y;
      if (!gesture.lock && Math.max(Math.abs(dx), Math.abs(dy)) >= 4)
        gesture.lock = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      if (gesture.lock === 'x') cy = gesture.y;
      else if (gesture.lock === 'y') cx = gesture.x;
    }
    const x = clamp((cx - rect.left) / (rect.width || 1), 1),
      y = clamp((cy - rect.top) / (rect.height || 1), 1);
    const nx = (cx - rect.left) / (rect.width || 1) - 0.5,
      ny = (cy - rect.top) / (rect.height || 1) - 0.5;
    const color = { ...this.color };
    if (gesture.panel === 'area') {
      color.s = x * 100;
      color.v = (1 - y) * 100;
    } else if (gesture.panel === 'hue')
      color.h = (this.sliderOrientation === 'vertical' ? y : x) * 360;
    else if (gesture.panel === 'value') color.v = x * 100;
    else if (gesture.panel === 'alpha')
      color.a = this.sliderOrientation === 'vertical' ? y : x;
    else
      features.disc?.drag(
        this as unknown as PickerHost,
        gesture.panel,
        nx,
        ny,
        color,
      );
    this.input(color);
  };

  protected readonly release = (event: PointerEvent) => {
    const gesture = this.gesture;
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    this.move(event);
    this.gesture = undefined;
    if (gesture.target.hasPointerCapture?.(gesture.pointerId))
      gesture.target.releasePointerCapture(gesture.pointerId);
    if (!this.disabled && !this.readonly) this.commit(gesture.start);
  };

  protected readonly cancel = () => this.cancelGesture();

  protected cancelGesture(): void {
    const gesture = this.gesture;
    if (!gesture) return;
    this.color = normalize(gesture.start);
    this.gesture = undefined;
    if (gesture.target.hasPointerCapture?.(gesture.pointerId))
      gesture.target.releasePointerCapture(gesture.pointerId);
    this.requestUpdate();
  }

  /** Resolves the colour channel a key press changes on a surface. */
  protected resolveKeyChannel(
    event: KeyboardEvent,
    panel: Surface,
  ): 'h' | 's' | 'v' | 'a' {
    const vertical = ['ArrowUp', 'ArrowDown'].includes(event.key);
    return panel === 'area' || panel === 'inner' || panel === 'tri'
        ? vertical
          ? 'v'
          : 's'
        : panel === 'wheel'
          ? vertical
            ? 's'
            : 'h'
          : panel === 'hue' || panel === 'ring'
            ? 'h'
            : panel === 'value'
              ? 'v'
              : 'a';
  }

  protected key(event: KeyboardEvent, panel: Surface): void {
    if (this.disabled || this.readonly) return;
    if (
      ![
        'ArrowRight',
        'ArrowLeft',
        'ArrowUp',
        'ArrowDown',
        'Home',
        'End',
        'PageUp',
        'PageDown',
      ].includes(event.key)
    )
      return;
    event.preventDefault();
    const before = { ...this.color },
      next = { ...this.color };
    const direction = ['ArrowRight', 'ArrowUp', 'PageUp', 'End'].includes(
      event.key,
    )
      ? 1
      : -1;
    const channel = this.resolveKeyChannel(event, panel);
    const max = channel === 'a' ? 1 : channel === 'h' ? 360 : 100;
    const pos = (n: number, fallback: number) =>
      Number.isFinite(n) && n > 0 ? n : fallback;
    const step =
      channel === 'a' ? pos(this.alphaStep, 0.01) : pos(this.keyboardStep, 1);
    const large = event.shiftKey || event.key.startsWith('Page');
    const amount =
      channel === 'a'
        ? step * (large ? 10 : 1)
        : large
          ? pos(this.largeStep, 10)
          : step;
    next[channel] =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? max
          : clamp(
              Math.round((next[channel] + direction * amount) / step) * step,
              max,
            );
    this.input(next);
    this.commit(before);
  }
}
