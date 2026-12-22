import { isRtlLanguage } from './masonry-extras.js';
import { getMasonryHost } from './masonry-host.js';
import { MasonryBaseTokens } from './masonry-base-tokens.js';

/** Virtual window and column helpers of the masonry. */
export abstract class MasonryBaseWindow extends MasonryBaseTokens {
  /** The range of the page that is realised when `virtual` is on. */
  get renderWindow(): { start: number; end: number; realised: number } {
    const host = getMasonryHost(this);
    return { ...host.windowRange };
  }


  /** Active columns, run by the default mount. @exception default-path */
  private activeColumns(): number {
    const host = getMasonryHost(this);
    if (host.printing && host.printColumns > 0) return host.printColumns;
    const portrait = globalThis.matchMedia?.('(orientation: portrait)').matches;
    const chosen = portrait ? host.columnsPortrait : host.columnsLandscape;
    return chosen > 0 ? chosen : host.columns;
  }


  /** Pack rtl, run by the default mount. @exception default-path */
  private packRtl(): boolean {
    const host = getMasonryHost(this);
    if (host.packPreference === 'rtl') return true;
    if (host.packPreference === 'ltr') return false;
    if (host.culturalPacking && isRtlLanguage(this.language)) return true;
    return this.direction === 'rtl';
  }


  /** Apply window, run by the default mount. @exception default-path */
  private applyWindow(sequence: HTMLElement[]): void {
    const host = getMasonryHost(this);
    const container = this.renderRoot.querySelector<HTMLElement>('.container');
    if (!container || !host.virtual) return;
    const top = -container.getBoundingClientRect().top;
    const start = top - host.overscan;
    const end = top + (globalThis.innerHeight || 0) + host.overscan;
    let fresh = 0;
    let realised = 0;
    for (const element of sequence) {
      const g = host.geometry.get(element);
      if (!g) continue;
      const inside = g.y + g.height >= start && g.y <= end;
      const hidden = element.hasAttribute('data-unrealised');
      if (inside && hidden) {
        if (host.renderBudget > 0 && fresh >= host.renderBudget) {
          host.onScroll();
          continue;
        }
        fresh++;
        element.removeAttribute('data-unrealised');
        this.send('item-realised', { key: g.key });
      } else if (!inside && !hidden) {
        element.style.blockSize = `${Math.max(1, g.height)}px`;
        element.setAttribute('data-unrealised', '');
        this.send('item-unrealised', { key: g.key });
      }
      if (!element.hasAttribute('data-unrealised')) realised++;
    }
    host.windowRange = { start, end, realised };
  }
}
