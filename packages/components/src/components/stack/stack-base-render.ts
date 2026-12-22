import { type WarStackEqualize, type WarStackOverflow, normalizeRatio, alignCss, normalizeGap, OVERFLOWS, normalizeLength, normalizeDividerStyle } from './stack-geometry.js';
import { enumOr } from '../../base/variants.js';
import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { getStackHost } from './stack-host.js';
import { WarStackBaseLayout } from './stack-base-layout.js';

/** Template rendering of the stack. */
export abstract class WarStackBaseRender extends WarStackBaseLayout {
  /** Render, run by the default mount. @exception default-path */
  protected override render() {
    const host = getStackHost(this);
    const axis = this.getAxis();
    const gaps = this.getGaps();
    const equalize = this.equalize as WarStackEqualize;
    const horizontal = axis.startsWith('row');
    const equalMain =
      equalize === 'both' || equalize === (horizontal ? 'width' : 'height');
    const equalCross =
      equalize === 'both' || equalize === (horizontal ? 'height' : 'width');
    const wrapping = this.getWrap();
    const classes = [
      'base',
      axis,
      equalMain ? 'equal-main' : '',
      equalCross ? 'equal-cross' : '',
      this.hasDivider() ? 'divider' : '',
      wrapping ? 'wrap' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const { role, label } = this.getAccessibility();
    const styles = this.buildBaseStyles(axis, gaps, wrapping);
    return html`<div
      part="container"
      class=${this.containerClasses()}
      style=${styleMap(this.containerStyles(styles['row-gap']))}
    >
      <div part="header" class="header" ?hidden=${!host.hasSlotted('header')}>
        <slot name="header" @slotchange=${() => host.refreshItems()}></slot>
      </div>
      <div
        part="base"
        class=${classes}
        data-inset=${this.getDividerInset()}
        data-dstyle=${normalizeDividerStyle(this.dividerStyle) ?? 'solid'}
        style=${styleMap(styles)}
        role=${role ?? nothing}
        aria-label=${label ?? nothing}
        lang=${this.locale?.trim() || nothing}
      >
        <slot @slotchange=${() => host.refreshItems()}></slot>
        ${this.renderDividers(horizontal ? 'v' : 'h')}
      </div>
      <div part="footer" class="footer" ?hidden=${!host.hasSlotted('footer')}>
        <slot name="footer" @slotchange=${() => host.refreshItems()}></slot>
      </div>
      ${this.renderStatus()}
    </div>`;
  }

  /** Flex container inline styles of the items area. @exception default-path */
  private buildBaseStyles(
    axis: string,
    gaps: { row: string; column: string },
    wrapping: boolean,
  ): Record<string, string> {
    const host = getStackHost(this);
    const overflow = this.overflow as WarStackOverflow;
    const ratio = normalizeRatio(this.aspectRatio);
    const ownGap = host.hasOwnGap();
    return {
      'flex-direction': axis,
      'flex-wrap': wrapping
        ? this.wrapReverse
          ? 'wrap-reverse'
          : 'wrap'
        : 'nowrap',
      'align-items': alignCss(this.getAlign()),
      'justify-content': alignCss(this.getJustify()),
      'align-content': alignCss(this.getAlignContent()),
      'row-gap': host.gapValue(
        gaps.row,
        ownGap || normalizeGap(this.rowGap) !== undefined,
      ),
      'column-gap': host.gapValue(
        gaps.column,
        ownGap || normalizeGap(this.columnGap) !== undefined,
      ),
      overflow: enumOr(overflow, OVERFLOWS, 'visible'),
      'min-inline-size': normalizeLength(this.minWidth) ?? '',
      'max-inline-size': normalizeLength(this.maxWidth) ?? '',
      'min-block-size': normalizeLength(this.minHeight) ?? '',
      'max-block-size': normalizeLength(this.maxHeight) ?? '',
      'aspect-ratio': ratio ?? '',
    };
  }

  /** Class list of the framed container. @exception default-path */
  private containerClasses(): string {
    return [
      'container',
      this.surface === true ? 'surface' : '',
      this.bordered === true ? 'bordered' : '',
      this.unstyled === true ? 'unstyled' : '',
    ]
      .filter(Boolean)
      .join(' ');
  }

  /** Padding, radius and divider custom properties of the framed container. @exception default-path */
  private containerStyles(rowGap: string | undefined): Record<string, string> {
    const host = getStackHost(this);
    return {
      '--stac-pad-inline': host.paddingValue('inline'),
      '--stac-pad-block': host.paddingValue('block'),
      '--stac-radius': host.radiusValue(),
      '--stac-section-gap': rowGap ?? '0',
      '--stac-divider-style':
        normalizeDividerStyle(this.dividerStyle) ?? 'solid',
    };
  }

  /** Decorative divider lines drawn over the gaps. @exception default-path */
  private renderDividers(orientation: string) {
    const host = getStackHost(this);
    return html`
${host.renderedDividers().map(
          ({ box, hidden }) =>
            html`<div
              part="divider"
              class="rule ${orientation}"
              aria-hidden="true"
              ?hidden=${hidden}
              style=${
                box
                  ? `--_pos:${box.pos}px;--_start:${box.start}px;--_len:${box.len}px`
                  : ''
              }
            ></div>`,
        )}
    `;
  }

  /** Live item count status, only with `announce-count-changes`. @exception default-path */
  private renderStatus() {
    const host = getStackHost(this);
    return html`
      ${
        this.announceCountChanges
          ? html`<div
              class="live"
              part="status"
              role="status"
              aria-live="polite"
              lang=${this.resolvedLocale}
            >
              ${this.getCountText(host.itemCount)}
            </div>`
          : nothing
      }
    `;
  }
}
