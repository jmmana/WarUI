import { arrowMove } from './back-to-top-locale.js';
import { JUMP_KEYS, FOOTER_BEHAVIORS } from './back-to-top-constants.js';
import type { Metrics, WarBackToTopVisibilityDetail, WarBackToTopDirection } from './back-to-top-types.js';
import { clamp, enumOr } from '../../base/variants.js';
import { decide, thresholdPx, type WarBackToTopReason } from './appearance.js';
import type { MotionScroller } from './scroll-motion.js';
import { getBackToTopHost } from './back-to-top-host.js';
import { BackToTopBaseLayout } from './back-to-top-base-layout.js';

/** Keyboard handling, metrics and visibility evaluation of the back-to-top button. */
export abstract class BackToTopBaseScroll extends BackToTopBaseLayout {
  private handleKey(event: KeyboardEvent): void {
    const host = getBackToTopHost(this);
    const active = this.shadowRoot?.activeElement;
    if (host.sections && active?.matches('[part=previous-section], [part=next-section]') &&
      (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      const move = arrowMove(event.key, this.direction);
      if (move) {
        event.preventDefault();
        this.renderRoot.querySelector<HTMLElement>(
          move === 'next' ? '[part=next-section]' : '[part=previous-section]',
        )?.focus();
        return;
      }
    }
    if (
      !host.showOnJump ||
      event.defaultPrevented ||
      event.altKey ||
      event.metaKey ||
      !(JUMP_KEYS[host.scrollDirection] as readonly string[]).includes(
        event.key,
      )
    ) {
      return;
    }
    const origin = event.composedPath()[0];
    if (origin instanceof HTMLElement) {
      if (
        origin.isContentEditable ||
        /^(input|textarea|select)$/i.test(origin.localName)
      )
        return;
      if (host.tracked && !host.tracked.contains(origin)) return;
    }
    host.hasJumped = true;
    host.syncSchedule();
  }
  private getMetrics(): Metrics | undefined {
    const host = getBackToTopHost(this);
    const target = host.tracked;
    if (target === undefined) return undefined;
    if (target) {
      const rect = target.getBoundingClientRect();
      return {
        top: target.scrollTop,
        scrollHeight: target.scrollHeight,
        client: target.clientHeight,
        viewportTop: rect.top,
        viewportBottom: rect.bottom,
      };
    }
    const view = host.view;
    const root = this.ownerDocument.documentElement;
    const layout = root.clientHeight || view?.innerHeight || 0;
    host.stableHeight = Math.max(host.stableHeight, layout);
    const visual = view?.visualViewport?.height || layout;
    const client =
      host.viewportMode === 'visual'
        ? visual
        : host.viewportMode === 'stable'
          ? host.stableHeight
          : layout;
    return {
      top: Math.max(view?.scrollY ?? 0, root.scrollTop),
      scrollHeight: root.scrollHeight,
      client,
      viewportTop: 0,
      viewportBottom: client,
    };
  }
  private syncVisibility(skipDelay = false): void {
    const host = getBackToTopHost(this);
    if (!this.isConnected || host.pausedState) return;
    host.syncLayout();
    const m = this.getMetrics();
    const range = m ? Math.max(0, m.scrollHeight - m.client) : 0;
    const top = m
      ? clamp(m.top, 0, range > 0 ? range : Number.MAX_SAFE_INTEGER)
      : 0;
    const position = top;
    const away =
      host.scrollDirection === 'down' && m ? range - position : position;
    const direction = host.tracker.update(
      away,
      clamp(host.upTolerancePx, 0, 200, 8),
    );
    if (away <= 0) host.hasJumped = false;
    host.syncProgress(m ? position : 0, range);
    const behavior = enumOr(host.footerBehavior, FOOTER_BEHAVIORS, 'lift');
    const overlap = this.computeFooterOverlap(m);
    const { want, reason } = this.resolveVisibility(m, range, away, direction, overlap, behavior);
    const footerLift =
      behavior === 'lift' && host.edge === 'bottom' ? Math.round(overlap) : 0;
    const avoided = host.computeAvoidLift();
    const lift = avoided < 0 ? avoided : Math.max(footerLift, avoided);
    if (lift !== host.lift) host.lift = lift;

    if (host.delayTimer !== undefined) {
      host.activeClock.clearTimeout(host.delayTimer);
      host.delayTimer = undefined;
    }
    if (want === host.isShownState) {
      host.lastReason = reason;
      return;
    }
    const delay = clamp(host.delayMs, 0, 10_000, 0);
    if (want && delay > 0 && reason !== 'manual' && !skipDelay) {
      host.delayTimer = host.activeClock.setTimeout(() => {
        host.delayTimer = undefined;
        this.syncVisibility(true);
      }, delay);
      return;
    }
    this.applyVisibility(want, reason, position);
  }

  /** Computes how far the avoided footer overlaps the viewport bottom, in px (0 when none). */
  private computeFooterOverlap(m: Metrics | undefined): number {
    const host = getBackToTopHost(this);
    let overlap = 0;
    const footer = m ? host.getAllMatches(host.avoidFooter)[0] : undefined;
    if (m && footer) {
      const offset = clamp(host.footerOffsetPx, 0, 1000, 16);
      const footerTop = footer.getBoundingClientRect().top;
      if (footerTop < m.viewportBottom)
        overlap = m.viewportBottom - footerTop + offset;
    }
    return overlap;
  }

  /** Decides whether the button should show and why, from the scroll metrics and the visibility rules. */
  private resolveVisibility(
    m: Metrics | undefined,
    range: number,
    away: number,
    direction: 'up' | 'down' | null,
    overlap: number,
    behavior: string,
  ) {
    const host = getBackToTopHost(this);
    const sections = host.showIn?.trim()
      ? host.getAllMatches(host.showIn)
      : undefined;
    return decide({
      containerMissing: !m,
      manual: host.visible,
      top: away,
      scrollHeight: m?.scrollHeight ?? 0,
      client: m?.client ?? 0,
      thresholdPx: thresholdPx(host.threshold, range),
      showOnUp: host.showOnUp,
      direction,
      minPageRatio: clamp(host.minPageRatio, 0, 50, 0),
      hideForFooter: overlap > 0 && behavior === 'hide',
      inSection:
        m && sections
          ? sections.some((section) => {
              const rect = section.getBoundingClientRect();
              return rect.bottom > m.viewportTop && rect.top < m.viewportBottom;
            })
          : undefined,
      jumped: host.showOnJump && host.hasJumped,
      hiddenByRule: host.isRuleHidden,
    });
  }

  /** Records the new visibility, mirrors it on the host and emits `visibility-change`. */
  private applyVisibility(want: boolean, reason: WarBackToTopReason, position: number): void {
    const host = getBackToTopHost(this);
    host.isShownState = want;
    host.lastReason = reason;
    host.changeSummary = this.formatMessage(
      want ? 'backToTopShown' : 'backToTopHidden',
    );
    this.setAttribute('data-state', want ? 'shown' : 'hidden');
    host.syncVisualState();
    host.emit<WarBackToTopVisibilityDetail>('visibility-change', {
      visible: want,
      reason,
      position,
    });
  }  private getTop(el: Element | null): number {
    const host = getBackToTopHost(this);
    return el
      ? el.scrollTop
      : Math.max(
          host.view?.scrollY ?? 0,
          this.ownerDocument.documentElement.scrollTop,
        );
  }
  private getMaxTop(el: Element | null): number {
    const host = getBackToTopHost(this);
    if (el) return Math.max(0, el.scrollHeight - el.clientHeight);
    const root = this.ownerDocument?.documentElement;
    if (!root) return 0;
    return Math.max(
      0,
      root.scrollHeight - (root.clientHeight || host.view?.innerHeight || 0),
    );
  }
  private createScroller(el: Element | null, to: () => number): MotionScroller {
    const host = getBackToTopHost(this);
    return {
      read: () => this.getTop(el),
      write: (top, behavior) => {
        const options = { top, behavior };
        if (!el) host.view?.scrollTo?.(options);
        else if (typeof el.scrollTo === 'function') el.scrollTo(options);
        else el.scrollTop = top;
      },
      target: to,
    };
  }
  private isHidden(el: Element): boolean {
    const host = getBackToTopHost(this);
    for (let node: Element | null = el; node; node = node.parentElement) {
      if (
        node.hasAttribute('hidden') ||
        host.view?.getComputedStyle(node).display === 'none'
      ) {
        return true;
      }
    }
    return false;
  }
  /** A connected, visible element, or `null` (missing or hidden). */
  private resolveElement(value: unknown): Element | null {
    const host = getBackToTopHost(this);
    const el =
      value instanceof Element
        ? value
        : typeof value === 'string'
          ? host.getAllMatches(value)[0]
          : undefined;
    return el?.isConnected && !this.isHidden(el) ? el : null;
  }
  /** The scrolled region first, then (with `scroll-ancestors`) every scrolled ancestor, window last. */
  private createScrollers(
    container: Element | null,
    direction: WarBackToTopDirection,
    target: Element | null,
  ): MotionScroller[] {
    const host = getBackToTopHost(this);
    const main = (): number => this.getTop(container);
    const frameTop = (): number => container?.getBoundingClientRect().top ?? 0;
    const offset = clamp(host.offsetPx, -10_000, 10_000, 0);
    const scrollers = [
      this.createScroller(container, () => {
        if (direction === 'down') return this.getMaxTop(container);
        if (!target) return 0;
        const delta = target.getBoundingClientRect().top - frameTop() - offset;
        return clamp(main() + delta, 0, this.getMaxTop(container));
      }),
    ];
    if (host.scrollAncestors && direction === 'up' && !target && container) {
      let node: Element | null = container;
      while (node) {
        const parent: Element | null =
          node.parentElement ?? (node.getRootNode() as ShadowRoot).host ?? null;
        if (
          parent &&
          parent.scrollTop > 0 &&
          /auto|scroll|overlay/.test(
            host.view?.getComputedStyle(parent).overflowY ?? '',
          )
        ) {
          scrollers.push(this.createScroller(parent, () => 0));
        }
        node = parent;
      }
      if (this.getTop(null) > 0) scrollers.push(this.createScroller(null, () => 0));
    }
    return scrollers;
  }
}
