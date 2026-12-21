import { type WarResizableBoxHandle, boxConstrain } from './resizable-box-model.js';
import { type TemplateResult, html, nothing } from 'lit';
import { NAMES } from './resizable-box-values.js';
import { getResizableBoxHost } from './resizable-box-host.js';
import { ResizableBoxBaseDrag } from './resizable-box-base-drag.js';

/** Keyboard resizing and handle templates of the resizable box. */
export abstract class ResizableBoxBaseKeyboard extends ResizableBoxBaseDrag {
  private key(event: KeyboardEvent, handle: WarResizableBoxHandle): void {
    const host = getResizableBoxHost(this);
    if (host.disabled) return;
    const amount = (event.shiftKey ? host.largeStep : host.step) || 1;
    const map: Record<string, [number, number]> = {
      ArrowRight: [1, 0],
      ArrowLeft: [-1, 0],
      ArrowDown: [0, 1],
      ArrowUp: [0, -1],
    };
    if (event.key === 'Home' || event.key === 'End') {
      const b = host.bounds();
      const now = this.getSize();
      event.preventDefault();
      const horizontal = handle.includes('e') || handle.includes('w');
      const goal =
        event.key === 'Home'
          ? horizontal
            ? b.minWidth
            : b.minHeight
          : horizontal
            ? b.maxWidth
            : b.maxHeight;
      if (Number.isFinite(goal))
        this.keyed(
          horizontal ? goal : now.width,
          horizontal ? now.height : goal,
          horizontal ? 'width' : 'height',
        );
      return;
    }
    const vector = map[event.key];
    if (!vector) return;
    event.preventDefault();
    const now = this.getSize();
    const [vx, vy] = vector;
    const horizontal = handle.includes('e') || handle.includes('w');
    const vertical = handle.includes('n') || handle.includes('s');
    // The arrow always grows or shrinks the dimension the handle controls.
    let w = now.width;
    let h = now.height;
    if (horizontal && vx) w += (handle.includes('w') ? -vx : vx) * amount;
    if (vertical && vy) h += (handle.includes('n') ? -vy : vy) * amount;
    if (w === now.width && h === now.height) return;
    this.keyed(w, h, w !== now.width ? 'width' : 'height');
  }


  private keyed(width: number, height: number, lead: 'width' | 'height'): void {
    const host = getResizableBoxHost(this);
    const now = this.getSize();
    const next = boxConstrain(width, height, host.bounds(), lead);
    host.commit(
      next,
      'keyboard',
      { x: next.width - now.width, y: next.height - now.height },
      true,
    );
    clearTimeout(host.announceTimer);
    host.announceTimer = setTimeout(() => {
      const size = this.getSize();
      this.speak(
        this.text('resiAnnounce', {
          width: this.format(Math.round(size.width)),
          height: this.format(Math.round(size.height)),
        }),
      );
    }, 150);
  }


  // ----------------------------------------------------------- render

  override asText(): string[] {
    const size = this.getSize();
    return [
      this.text('resiSize', {
        width: this.format(Math.round(size.width)),
        height: this.format(Math.round(size.height)),
      }),
    ];
  }


  protected override get defaultKeys(): Record<string, string> {
    return {
      'Arrow keys': this.text('resiKeyResize'),
      'Shift+Arrow keys': this.text('resiKeyLarge'),
      'Home / End': this.text('resiKeyLimits'),
      Escape: this.text('resiKeyCancel'),
    };
  }


  /** Renders one resize handle button. @exception default-path */
  private handle(name: WarResizableBoxHandle): TemplateResult {
    const host = getResizableBoxHost(this);
    const size = this.getSize();
    const horizontal = name.includes('e') || name.includes('w');
    return html`<button
      type="button"
      class="handle ${name}"
      part="handle handle-${name}"
      role="separator"
      aria-orientation=${horizontal && name.length === 1 ? 'vertical' : 'horizontal'}
      aria-label=${this.text('resiHandle', { edge: this.text(NAMES[name]!) })}
      aria-valuetext=${this.text('resiSize', { width: this.format(Math.round(size.width)), height: this.format(Math.round(size.height)) })}
      aria-valuenow=${Math.round(horizontal ? size.width : size.height)}
      ?data-active=${host.drag?.handle === name}
      ?disabled=${host.disabled}
      @pointerdown=${(e: PointerEvent) => host.begin(e, name)}
      @pointermove=${(e: PointerEvent) => host.move(e)}
      @pointerup=${(e: PointerEvent) => host.finish(e)}
      @pointercancel=${(e: PointerEvent) => host.finish(e)}
      @keydown=${(e: KeyboardEvent) => this.key(e, name)}
      @dblclick=${() => {
        if (!host.disabled) this.resetSize();
      }}
    ></button>`;
  }


  /** Renders the box with its handles and live status. @exception default-path */
  protected override render(): TemplateResult {
    const host = getResizableBoxHost(this);
    const size = this.getSize();
    const reduced =
      this.motion === 'reduce' ||
      (host.respectReducedMotion &&
        this.motion === 'auto' &&
        (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ??
          false));
    const badge =
      host.showSizeBadge === 'always' ||
      (host.showSizeBadge === 'while-resizing' && host.resizing);
    return this.kit(
      html`<div
          class="box ${host.animated && !reduced && !host.resizing ? 'animated' : ''}"
          part="container"
          data-variant=${host.variant}
          data-handle-style=${host.handleStyle}
          ?data-unstyled=${host.unstyled}
          role="group"
          aria-label=${this.label || this.text('resiLabel')}
          aria-disabled=${host.disabled ? 'true' : nothing}
        >
          <div part="content"><slot></slot></div>
          ${host.activeHandles.map((name) => this.handle(name))}
          ${
            badge
              ? html`<span part="badge" aria-hidden="true"
                  >${this.format(Math.round(size.width))} ×
                  ${this.format(Math.round(size.height))}</span
                >`
              : nothing
          }
        </div>
        ${this.renderExtras()}`,
    );
  }
}
