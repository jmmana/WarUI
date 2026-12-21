import type { WarBackToTopDirection, WarBackToTopScrollResult, WarBackToTopScrollDetail, WarBackToTopInteractionDetail, WarBackToTopSectionDetail } from './back-to-top-types.js';
import { type WarBackToTopScrollStatus, adaptiveDuration, startMotion, easingFunction } from './scroll-motion.js';
import { enumOr, clamp } from '../../base/variants.js';
import { SCROLL_BEHAVIORS, FOLLOW_DURATION_MS } from './back-to-top-constants.js';
import { getBackToTopHost, type BackToTopHost } from './back-to-top-host.js';
import { BackToTopBaseScroll } from './back-to-top-base-scroll.js';

/** Scrolling, hash, focus and click handling of the back-to-top button. */
export abstract class BackToTopBaseActions extends BackToTopBaseScroll {
  private applyScroll(
    trigger: 'user' | 'api',
    direction: WarBackToTopDirection,
  ): Promise<WarBackToTopScrollResult> {
    const host = getBackToTopHost(this);
    const outcome = (
      status: WarBackToTopScrollStatus,
      top: number,
    ): WarBackToTopScrollResult => ({ status, top, trigger });
    if (this.isConnected && !host.unbind) host.syncBindings();
    const container = host.tracked;
    const view = host.view;
    if (container === undefined || !view || !this.isConnected)
      return Promise.resolve(outcome('unavailable', 0));
    let target: Element | null = null;
    if (direction === 'up' && host.target) {
      target = host.resolveElement(host.target);
      if (!target)
        return Promise.resolve(outcome('unavailable', host.getTop(container)));
    }
    const scrollers = host.createScrollers(container, direction, target);
    const main = scrollers[0]!;
    const behavior = host.reducedMotion
      ? 'auto'
      : enumOr(host.scrollBehavior, SCROLL_BEHAVIORS, 'smooth');
    const follow = host.dynamicHeight === 'follow';
    const duration = this.computeScrollDuration(main, follow);
    const animate = behavior === 'smooth' && duration > 0;
    const top = Math.round(main.target());
    const detail = { behavior, container, trigger, direction, top, target, durationMs: animate ? duration : 0 };
    if (!this.emitScrollRequest(detail)) {
      return Promise.resolve(outcome('canceled', main.read()));
    }
    host.active?.stop('superseded');

    const done = this.applyScrollMotion(view, scrollers, behavior, animate ? duration : -1, follow);
    if (trigger === 'user') {
      this.applyFocusReturn(
        host.resolveElement(host.focusTarget) ??
          container ??
          this.ownerDocument.body,
      );
    }
    return done.then((status) => this.handleScrollEnd(status, outcome, main, target, trigger));
  }

  /** Emits the cancelable `scroll-to-top` event; false when a listener canceled it. */
  private emitScrollRequest(detail: WarBackToTopScrollDetail): boolean {
    return getBackToTopHost(this).emit<WarBackToTopScrollDetail>('scroll-to-top', detail, { cancelable: true });
  }

  /** Computes the scroll duration in ms: adaptive to the distance, or fixed; follow mode never uses zero. */
  private computeScrollDuration(main: { target(): number; read(): number }, follow: boolean): number {
    const host = getBackToTopHost(this);
    let duration = host.adaptiveDuration
      ? adaptiveDuration(
          Math.abs(main.target() - main.read()),
          host.speedPxPerMs,
          host.minDurationMs,
          host.maxDurationMs,
        )
      : clamp(host.durationMs, 0, 10_000, 0);
    if (follow && duration === 0) duration = FOLLOW_DURATION_MS;
    return duration;
  }

  /** Starts the scroll motion (animated, native or instant) and resolves with how it ended; a negative duration means no animation. */
  private applyScrollMotion(
    view: Window,
    scrollers: ReturnType<BackToTopHost['createScrollers']>,
    behavior: string,
    duration: number,
    follow: boolean,
  ): Promise<WarBackToTopScrollStatus> {
    const host = getBackToTopHost(this);
    const animate = duration >= 0;
    let done: Promise<WarBackToTopScrollStatus> = Promise.resolve('completed');
    if (behavior === 'smooth') {
      if (!animate)
        for (const s of scrollers) s.write(Math.round(s.target()), 'smooth');
      const motion = startMotion(
        view,
        scrollers,
        animate
          ? {
              kind: 'animate',
              durationMs: duration,
              ease: easingFunction(host.easing),
              follow,
            }
          : { kind: 'native' },
        host.interruptible,
      );
      host.active = motion;
      done = motion.done.finally(() => {
        if (host.active === motion) host.active = undefined;
      });
    } else {
      for (const s of scrollers) s.write(Math.round(s.target()), 'auto');
    }
    return done;
  }

  /** Reports the end of a scroll: updates the summary, emits `scroll-end` and tidies the hash. */
  private handleScrollEnd(
    status: WarBackToTopScrollStatus,
    outcome: (status: WarBackToTopScrollStatus, top: number) => WarBackToTopScrollResult,
    main: { read(): number },
    target: Element | null,
    trigger: 'user' | 'api',
  ): WarBackToTopScrollResult {
    const host = getBackToTopHost(this);
    const result = outcome(status, main.read());
    if (status === 'completed') {
      host.changeSummary = this.formatMessage('backToTopScrollSummary', {
        position: result.top,
      });
    }
    host.emit<WarBackToTopScrollResult>('scroll-end', result);
    if (status === 'completed' && trigger === 'user') this.applyHash(target);
    return result;
  }
  /** Optionally tidies the URL hash with the History API (no jump, router state kept). */
  private applyHash(target: Element | null): void {
    const host = getBackToTopHost(this);
    const view = host.view;
    if (!view || host.hashMode === 'keep') return;
    try {
      const { location, history } = view;
      let next = '';
      if (host.hashMode === 'set') {
        if (!target?.id) return;
        next = `#${encodeURIComponent(target.id)}`;
      }
      if (location.hash === next) return;
      const url = `${location.pathname}${location.search}${next}`;
      if (host.hashHistory === 'push')
        history.pushState(history.state, '', url);
      else history.replaceState(history.state, '', url);
    } catch {
      // Sandboxed or restricted documents may refuse history changes.
    }
  }
  /** The button hides after use: hand focus back to the scrolled region. */
  private applyFocusReturn(region: Element | null): void {
    const base = this.renderRoot.querySelector('[part=base]');
    if (!region || this.shadowRoot?.activeElement !== base) return;
    const hadTabindex = region.hasAttribute('tabindex');
    if (!hadTabindex) {
      region.setAttribute('tabindex', '-1');
      region.addEventListener(
        'blur',
        () => region.removeAttribute('tabindex'),
        { once: true },
      );
    }
    (region as HTMLElement).focus({ preventScroll: true });
  }
  private readonly handleClick = (): void => {
    const host = getBackToTopHost(this);
    if (host.disabled || host.loading) return;
    host.emit('click', { direction: host.scrollDirection, position: this.getCurrentPosition() });
    if (host.badge > 0 && host.badgeTarget && host.applyBadgeScroll()) {
      this.emitInteraction('badge', 'click', host.scrollDirection);
      return;
    }
    if (host.confirm && !host.isConfirming) {
      host.isConfirming = true;
      return;
    }
    host.isConfirming = false;
    this.emitInteraction('scroll', 'click', host.scrollDirection);
    void this.applyScroll('user', host.scrollDirection);
  };
  private readonly handleShortcut = (event: KeyboardEvent): void => {
    const host = getBackToTopHost(this);
    const shortcut = host.shortcut?.trim();
    if (!shortcut || host.disabled || host.loading || !this.isShortcutMatch(event, shortcut)) return;
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        target.closest('input, textarea, select, [contenteditable="true"], [role="textbox"]'))
    ) return;
    event.preventDefault();
    if (host.confirm) {
      host.isConfirming = true;
      return;
    }
    this.emitInteraction('scroll', 'shortcut', host.scrollDirection);
    void this.applyScroll('user', host.scrollDirection);
  };
  private readonly handleRouteChange = (): void => {
    const host = getBackToTopHost(this);
    if (!host.resetOnRoute || host.disabled || host.loading) return;
    host.visible = undefined;
    host.isConfirming = false;
    host.sectionIndex = -1;
    host.syncVisibility();
    queueMicrotask(() => void this.scrollToTop());
  };
  private readonly handleExportStart = (): void => this.setExporting(true);
  private readonly handleExportEnd = (): void => this.setExporting(false);
  private getCurrentPosition(): number {
    const host = getBackToTopHost(this);
    return Math.round(
      host.tracked === undefined ? host.view?.scrollY ?? 0 : host.getTop(host.tracked),
    );
  }
  private emitInteraction(
    action: WarBackToTopInteractionDetail['action'],
    source: WarBackToTopInteractionDetail['source'],
    direction: WarBackToTopDirection,
  ): void {
    const host = getBackToTopHost(this);
    host.emit<WarBackToTopInteractionDetail>('interaction', {
      action,
      source,
      direction,
      position: this.getCurrentPosition(),
      badgeCount: host.badge,
    });
  }
  private isShortcutMatch(event: KeyboardEvent, shortcut: string): boolean {
    const keys = shortcut.toLowerCase().split('+').map((part) => part.trim());
    const key = keys.at(-1);
    if (!key || event.key.toLowerCase() !== key) return false;
    return (
      event.ctrlKey === keys.includes('ctrl') &&
      event.metaKey === (keys.includes('meta') || keys.includes('cmd')) &&
      event.altKey === keys.includes('alt') &&
      event.shiftKey === keys.includes('shift')
    );
  }
  private handleSectionMove(direction: 'next' | 'previous'): boolean {
    const host = getBackToTopHost(this);
    let sections: Element[] = [];
    try {
      sections = [...this.ownerDocument.querySelectorAll(host.sections ?? '')].filter(
        (section) =>
          !section.hasAttribute('hidden') &&
          section.getAttribute('aria-hidden') !== 'true' &&
          !section.closest('[hidden], [aria-hidden="true"]'),
      );
    } catch {
      return false;
    }
    if (sections.length === 0) return false;
    const index =
      host.sectionIndex < 0
        ? direction === 'next'
          ? 0
          : sections.length - 1
        : (host.sectionIndex + (direction === 'next' ? 1 : -1) + sections.length) % sections.length;
    const target = sections[index];
    if (!target) return false;
    host.sectionIndex = index;
    this.requestUpdate();
    try {
      (target as HTMLElement).scrollIntoView?.({
        behavior: host.reducedMotion ? 'auto' : host.scrollBehavior,
        block: 'start',
      });
      host.emit<WarBackToTopSectionDetail>('section-change', {
        direction,
        index,
        target,
      });
      this.emitInteraction(
        direction === 'next' ? 'section-next' : 'section-previous',
        'click',
        'down',
      );
      return true;
    } catch {
      return false;
    }
  }
}
