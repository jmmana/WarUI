import { shared } from './lightbox-shared.js';
import { sizeTargets, stack } from './lightbox-constants.js';
import { focus, prepare } from './lightbox-dialog.js';
import { destroy, willUpdate, updated } from './lightbox-state.js';
import { getLightboxHost } from './lightbox-host.js';
import { type PropertyValues, type TemplateResult } from 'lit';
import { type WarLightboxCause, type WarLightboxToolbarItem } from './lightbox-types.js';
import { run, spread, onPointerDown, allows, onPointerMove, onPointerUp, glide, onDoubleClick, onWheel } from './lightbox-gestures.js';
import { pixelAt, inspect } from './lightbox-viewport.js';
import { onMediaError, onMediaLoad } from './lightbox-navigation.js';
import { type WarLightboxItem } from './lightbox-model.js';
import { thumb, renderFallback, renderMedia, renderSlide } from './lightbox-render-slide.js';
import { renderButton, renderTool, renderIndicator, renderStage } from './lightbox-render-chrome.js';
import './lightbox-locale.js';
import { render } from './lightbox-render.js';
import { LightboxBaseBehavior2 } from './lightbox-base-behavior-2.js';
import type { WarLightbox } from './war-lightbox.js';

/** Behavior group 3 of the lightbox. */
export class LightboxBaseBehavior3 extends LightboxBaseBehavior2 {
  override connectedCallback(): void {
    super.connectedCallback();
    const doc = this.ownerDocument;
    doc.addEventListener('click', getLightboxHost(this).onTrigger);
    this.disposables.add(() =>
      doc.removeEventListener('click', getLightboxHost(this).onTrigger),
    );
    const view = doc.defaultView;
    if (view?.ResizeObserver) {
      shared.sizeObserver ??= new view.ResizeObserver((entries) => {
        for (const entry of entries) sizeTargets.get(entry.target)?.();
      });
      this.disposables.add(() => {
        const dialog = getLightboxHost(this).dialog;
        if (dialog) {
          shared.sizeObserver?.unobserve(dialog);
          sizeTargets.delete(dialog);
        }
        if (!sizeTargets.size) {
          shared.sizeObserver?.disconnect();
          shared.sizeObserver = undefined;
        }
      });
    }
    this.disposables.add(() => {
      getLightboxHost(this).release?.();
      getLightboxHost(this).release = null;
      const at = stack.indexOf(this as unknown as WarLightbox);
      if (at >= 0) stack.splice(at, 1);
      for (const timer of getLightboxHost(this).timers.values()) clearTimeout(timer);
      getLightboxHost(this).timers.clear();
      getLightboxHost(this).playing = false;
      getLightboxHost(this).request += 1;
    });
    if (!getLightboxHost(this).items.length && this.querySelector('a[href]')) getLightboxHost(this).fromLinks();
  }

  /** Closes, releases caches and timers, and removes the element. */
  destroy(): void { destroy(getLightboxHost(this)); }

  protected override willUpdate(changed: PropertyValues<WarLightbox>): void { willUpdate(getLightboxHost(this), changed); }

  protected override firstUpdated(): void {
    const dialog = getLightboxHost(this).dialog;
    if (dialog && shared.sizeObserver) {
      sizeTargets.set(dialog, () => {
        const width = dialog.getBoundingClientRect().width;
        const narrow =
          getLightboxHost(this).resizeMode === 'auto' && width > 0 && width < getLightboxHost(this).minSize;
        if (narrow !== getLightboxHost(this).narrow) {
          getLightboxHost(this).narrow = narrow;
          requestAnimationFrame(() => this.requestUpdate());
        }
      });
      shared.sizeObserver.observe(dialog);
    }
  }

  protected override updated(changed: PropertyValues<WarLightbox>): void { updated(getLightboxHost(this), changed); }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      if (stack.at(-1) !== (this as unknown as object) && stack.length) return;
      if (getLightboxHost(this).panel || getLightboxHost(this).popup) {
        getLightboxHost(this).panel = null;
        getLightboxHost(this).popup = '';
        this.requestUpdate();
      } else if (getLightboxHost(this).closeOnEscape) getLightboxHost(this).close('keyboard');
      return;
    }
    if (!getLightboxHost(this).keyboard) return;
    const tag = (event.composedPath()[0] as Element).tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'VIDEO') return;
    const rtl = this.direction === 'rtl';
    const zoomed = getLightboxHost(this).view.zoom > 1;
    const defaults: Record<string, string> = {
      ArrowRight: zoomed ? 'pan-right' : rtl ? 'previous' : 'next',
      ArrowLeft: zoomed ? 'pan-left' : rtl ? 'next' : 'previous',
      ArrowUp: 'pan-up',
      ArrowDown: 'pan-down',
      Home: 'first',
      End: 'last',
      '+': 'zoom-in',
      '=': 'zoom-in',
      '-': 'zoom-out',
      '0': 'fit',
      r: 'rotate',
      i: 'info',
      f: 'fullscreen',
      '?': 'help',
      ' ': 'play',
    };
    const action = getLightboxHost(this).keymap?.[event.key] ?? defaults[event.key];
    if (!action || (event.key === ' ' && tag === 'BUTTON')) return;
    event.preventDefault();
    getLightboxHost(this).send('keymap', { key: event.key, action });
    this.run(action, 'keyboard');
  }

  protected run(action: string, cause: WarLightboxCause): void { run(getLightboxHost(this), action, cause); }

  protected spread(): number { return spread(getLightboxHost(this)); }

  protected onPointerDown(event: PointerEvent): void { onPointerDown(getLightboxHost(this), event); }

  protected allows(gesture: 'swipe' | 'pan' | 'close'): boolean { return allows(getLightboxHost(this), gesture); }

  protected onPointerMove(event: PointerEvent): void { onPointerMove(getLightboxHost(this), event); }

  protected onPointerUp(event: PointerEvent): void { onPointerUp(getLightboxHost(this), event); }

  protected glide(vx: number, vy: number): void { glide(getLightboxHost(this), vx, vy); }

  protected onDoubleClick(event: MouseEvent): void { onDoubleClick(getLightboxHost(this), event); }

  protected onWheel(event: WheelEvent): void { onWheel(getLightboxHost(this), event); }

  /** Reads the colour of an image pixel, in image coordinates. */
  pixelAt(x: number, y: number): string { return pixelAt(getLightboxHost(this), x, y); }

  protected inspect(event: PointerEvent): void { inspect(getLightboxHost(this), event); }

  protected async onMediaError(index: number): Promise<void> { return onMediaError(getLightboxHost(this), index); }

  protected onMediaLoad(index: number): void { onMediaLoad(getLightboxHost(this), index); }

  protected thumb(item: WarLightboxItem): string { return thumb(getLightboxHost(this), item); }

  protected renderFallback(item: WarLightboxItem, index: number) { return renderFallback(getLightboxHost(this), item, index); }

  protected renderMedia(item: WarLightboxItem, index: number): unknown { return renderMedia(getLightboxHost(this), item, index); }

  protected renderSlide(index: number): TemplateResult { return renderSlide(getLightboxHost(this), index); }

  protected button(label: string, content: string, run: () => unknown, pressed?: boolean, className = '',): TemplateResult { return renderButton(getLightboxHost(this), label, content, run, pressed, className); }

  protected tool(name: WarLightboxToolbarItem): unknown { return renderTool(getLightboxHost(this), name); }

  protected renderIndicator() { return renderIndicator(getLightboxHost(this)); }

  protected renderStage(): unknown { return renderStage(getLightboxHost(this)); }

  override render(): TemplateResult { return render(getLightboxHost(this)); }

  override focus(options?: FocusOptions): void { focus(getLightboxHost(this), options); }

  /** Loads the lazy image template the first time it is asked for. */
  async prepare(): Promise<void> { return prepare(getLightboxHost(this)); }
}
