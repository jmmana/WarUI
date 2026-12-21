import type { WarResizableBoxHandle } from './resizable-box-model.js';
import { featureModule } from '../../base/features.js';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import { type TemplateResult, html, nothing } from 'lit';
import { NAMES } from './resizable-box-values.js';
import { getResizableBoxHost } from './resizable-box-host.js';
import { ResizableBoxBaseDrag } from './resizable-box-base-drag.js';

type DragFeature = typeof import('./features/drag.js');

/** Keyboard resizing and handle templates of the resizable box. */
export abstract class ResizableBoxBaseKeyboard extends ResizableBoxBaseDrag {
  /** Stays in the core because the public API reads handleKey synchronously. @exception sync-public-contract */
  private handleKey(event: KeyboardEvent, handle: WarResizableBoxHandle): void {
    const feature = featureModule<DragFeature>(this, 'drag');
    if (feature) feature.handleKey(this as never, event, handle);
    else handleFeatureCall<DragFeature>(this, 'drag', (loaded) => loaded.handleKey(this as never, event, handle));
  }

  /** Starts loading the drag feature when a handle is pointed at or focused. @exception sync-public-contract */
  private loadDragFeature(): void {
    handleFeatureCall<DragFeature>(this, 'drag', () => undefined);
  }

  // ----------------------------------------------------------- render

  /** Stays in the core because the public API reads asText synchronously. @exception sync-public-contract */
  override asText(): string[] {
    const size = this.getSize();
    return [
      this.text('resiSize', {
        width: this.format(Math.round(size.width)),
        height: this.format(Math.round(size.height)),
      }),
    ];
  }


  /** Stays in the core because the public API reads defaultKeys synchronously. @exception sync-public-contract */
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
      @pointerdown=${(e: PointerEvent) => host.handleDragStart(e, name, e.currentTarget as HTMLElement)}
      @pointermove=${(e: PointerEvent) => host.handleDragMove(e)}
      @pointerup=${(e: PointerEvent) => host.handleDragEnd(e)}
      @pointercancel=${(e: PointerEvent) => host.handleDragEnd(e)}
      @pointerenter=${() => this.loadDragFeature()}
      @focus=${() => this.loadDragFeature()}
      @keydown=${(e: KeyboardEvent) => this.handleKey(e, name)}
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
