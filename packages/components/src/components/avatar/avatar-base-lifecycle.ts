import { clamp } from '../../base/variants.js';
import { loadFeature } from '../../base/features.js';
import { closeTimer } from './avatar-image-source.js';
import { getAvatarElement, getAvatarHost } from './avatar-host.js';
import { type PropertyValues } from 'lit';
import { willUpdate, updated, getNow } from './avatar-lifecycle.js';
import { renderImage } from './avatar-render-parts.js';
import { render } from './avatar-render.js';
import { AvatarLocaleThemeBase } from './avatar-base-locale-theme.js';

/** Holds the element lifecycle hooks, timing and render entry point of the avatar. */
export class AvatarLifecycleBase extends AvatarLocaleThemeBase {
  private renderCount = 0;

  private renderStartedAt = 0;

  /** Exports a canvas rendering of the avatar at the requested pixel size. */
  async toImage(size = 96): Promise<Blob> {
    const dimension = clamp(Number(size), 16, 1024, 96);
    const feature = await loadFeature<typeof import('./features/to-image.js')>(
      this,
      'image',
    );
    if (!feature) throw new Error('war-avatar: the image feature failed to load');
    return feature.renderImage(getAvatarElement(this), dimension);
  }

  override connectedCallback(): void {
    const host = getAvatarHost(this);
    super.connectedCallback();
    this.addEventListener('pointerenter', host.handlePointerEnter);
    this.addEventListener('pointerleave', host.handlePointerLeave);
    this.addEventListener('focusin', host.handleFocusIn);
    this.addEventListener('focusout', host.handleFocusOut);
    this.addEventListener('keydown', host.handleKeydown);
    this.disposables.add(() => {
      closeTimer(getAvatarHost(this));
      this.removeEventListener('pointerenter', host.handlePointerEnter);
      this.removeEventListener('pointerleave', host.handlePointerLeave);
      this.removeEventListener('focusin', host.handleFocusIn);
      this.removeEventListener('focusout', host.handleFocusOut);
      this.removeEventListener('keydown', host.handleKeydown);
      clearTimeout(host.tipTimer);
      if (host.groupTimer !== undefined) clearTimeout(host.groupTimer);
      host.groupTimer = undefined;
    });
  }

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getAvatarHost(this), changed); }

  protected override updated(changed: PropertyValues): void { updated(getAvatarHost(this), changed); }

  private getNow(): number { return getNow(getAvatarHost(this)); }

  private renderImage() { return renderImage(getAvatarHost(this)); }

  protected override render() { return render(getAvatarHost(this)); }
}
