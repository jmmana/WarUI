import { VARIANTS, ANIMATIONS } from './skeleton-types.js';
import { type TemplateResult, html, nothing } from 'lit';
import { parseLineWidths, sanitizeLength, sanitizeCount, MAX_COUNT, sanitizeRatio, sanitizeBound, sanitizeGap, sharedPhase } from './skeleton-loading.js';
import { styleMap } from 'lit/directives/style-map.js';
import { enumOr } from '../../base/variants.js';
import { getSkeletonHost } from './skeleton-host.js';
import { SkeletonBaseReveal } from './skeleton-base-reveal.js';

/** Item and main templates of the skeleton. */
export abstract class SkeletonBaseRender extends SkeletonBaseReveal {
  /** Render shimmer, run by the default mount. @exception default-path */
  private renderShimmer(): TemplateResult {
    return html`<span class="shimmer" part="shimmer"></span>`;
  }

  /** Render lines, run by the default mount. @exception default-path */
  private renderLines(lines: number): TemplateResult[] {
    const host = getSkeletonHost(this);
    const shimmer = this.renderShimmer();
    const widths = parseLineWidths(host.lineWidths);
    const last = sanitizeLength(host.lastLineWidth) ?? '70%';
    return Array.from({ length: lines }, (_, index) => {
      const own = widths[index];
      const width =
        own || (lines > 1 && index === lines - 1 ? last : undefined);
      return html`<div
        class="block line"
        part="line"
        style=${styleMap({ 'inline-size': width })}
      >
        ${shimmer}
      </div>`;
    });
  }

  /** Render item, run by the default mount. @exception default-path */
  private renderItem(
    variant: (typeof VARIANTS)[number],
    lines: number,
    ratio: string | undefined,
  ): TemplateResult {
    const shimmer = this.renderShimmer();
    const bars = this.renderLines(lines);
    const media = ratio ? 'block media ratio' : 'block media';
    switch (variant) {
      case 'rect':
        return html`<div class="item" part="item">
          <div
            class=${ratio ? 'block rect ratio' : 'block rect'}
            part="media rect"
          >
            ${shimmer}
          </div>
        </div>`;
      case 'circle':
        return html`<div class="item" part="item">
          <div class="block circle" part="media circle">${shimmer}</div>
        </div>`;
      case 'card':
        return html`<div class="item card" part="item">
          <div class=${media} part="media rect">${shimmer}</div>
          <div class="body">${bars}</div>
        </div>`;
      case 'list-item':
        return html`<div class="item list-item" part="item">
          <div class="block media" part="media avatar">${shimmer}</div>
          <div class="body">${bars}</div>
        </div>`;
      default:
        return html`<div class="item" part="item">
          <div class="body">${bars}</div>
        </div>`;
    }
  }


  /** Get placeholder style, run by the default mount. @exception default-path */
  private getPlaceholderStyle(ratio: string | undefined) {
    const host = getSkeletonHost(this);
    const width = sanitizeLength(host.width);
    const height = sanitizeLength(host.height);
    const grouped = Boolean(host.joinedGroup);
    return {
      '--_w': width,
      '--_h': height,
      '--_d': width && height ? `min(${width}, ${height})` : (height ?? width),
      '--_ar': ratio,
      '--_ig': sanitizeGap(host.gap),
      '--_maxw': sanitizeBound(host.maxWidth, true),
      '--_minw': sanitizeBound(host.minWidth),
      '--_maxh': sanitizeBound(host.maxHeight, true),
      '--_minh': sanitizeBound(host.minHeight),
      '--_lh': sanitizeLength(host.lineHeight),
      '--_lg': sanitizeLength(host.lineGap),
      '--_phase': grouped ? sharedPhase() : undefined,
    };
  }

  /** Render placeholder, run by the default mount. @exception default-path */
  private renderPlaceholder() {
    const host = getSkeletonHost(this);
    const variant = this.getVariant();
    const lines = this.getLineCount();
    const count = sanitizeCount(host.count, MAX_COUNT);
    const animation = enumOr(host.animation, ANIMATIONS, 'wave');
    const ratio = sanitizeRatio(host.aspectRatio);
    const maxHeight = sanitizeBound(host.maxHeight, true);
    const items = Array.from({ length: count }, () =>
      this.renderItem(variant, lines, ratio),
    );
    return html`<div
      class=${
        maxHeight && maxHeight !== 'none' ? 'placeholder clip' : 'placeholder'
      }
      part="placeholder container"
      aria-hidden="true"
      inert
      data-animation=${animation}
      dir=${this.resolvedDirection}
      style=${styleMap(this.getPlaceholderStyle(ratio))}
      ?hidden=${!host.shown}
    >
      ${
        host.shown && !this.querySelector(':scope > [slot=placeholder]')
          ? items
          : nothing
      }
      <slot name="placeholder" @slotchange=${() => host.requestUpdate()}></slot>
    </div>`;
  }

  /** Render notices, run by the default mount. @exception default-path */
  private renderNotices() {
    const host = getSkeletonHost(this);
    const direction = this.resolvedDirection;
    const loadingText = this.loadingText;
    return html`${
      host.shown && loadingText
        ? html`<span class="sr-only" part="label" dir=${direction}
            ><bdi dir="auto">${loadingText}</bdi></span
          >`
        : nothing
    }
    ${
      host.announceComplete
        ? html`<div
            class="sr-only"
            part="announcement"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            ${
              host.announcement
                ? html`<bdi dir="auto">${host.announcement}</bdi>`
                : nothing
            }
          </div>`
        : nothing
    }`;
  }

  /** Render content, run by the default mount. @exception default-path */
  private renderContent() {
    const host = getSkeletonHost(this);
    const height = sanitizeLength(host.height);
    return html`<div
      class=${
        host.shown && host.keepMounted
          ? 'content kept'
          : host.revealing
            ? 'content reveal'
            : 'content'
      }
      part="content"
      data-empty=${this.hasContent ? nothing : ''}
      ?inert=${host.shown}
      style=${styleMap({
        '--_h': host.height ? height : undefined,
        '--_fade': `${this.effectiveFadeDuration}ms`,
      })}
      ?hidden=${host.shown && !host.keepMounted}
    >
      <slot @slotchange=${() => host.requestUpdate()}></slot>
    </div>`;
  }

  /** Render, run by the default mount. @exception default-path */
  protected override render(): TemplateResult {
    return html`
      ${this.renderPlaceholder()} ${this.renderNotices()}
      ${this.renderContent()}
    `;
  }
}
