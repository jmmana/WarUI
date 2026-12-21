import { EASINGS } from './anchor-constants.js';
import { getAnchorHost } from './anchor-host.js';
import { AnchorBaseDiscovery } from './anchor-base-discovery.js';

/** Measuring, activation, scrolling and hash navigation of the anchor. */
export abstract class AnchorBaseScrolling extends AnchorBaseDiscovery {
  /** Reads section positions and updates the active entry and progress. @exception default-path */
  measure(): void {
    const host = getAnchorHost(this);
    if (!this.isConnected) return;
    host.measures++;
    const scroller = host.scroller;
    const box = scroller?.getBoundingClientRect();
    const top = box?.top ?? 0;
    const height = scroller?.clientHeight ?? host.view?.innerHeight ?? 0;
    const root = scroller ?? this.ownerDocument.documentElement;
    const range = root.scrollHeight - height;
    const position = scroller?.scrollTop ?? host.view?.scrollY ?? 0;
    host.ratio = range > 0 ? Math.min(1, Math.max(0, position / range)) : 0;
    if (!host.spy) return;
    const line = host.offset + host.fixedOffset + host.threshold;
    const sections = this.entries()
      .filter((entry) => !entry.item.disabled && !entry.item.external)
      .flatMap((entry) => {
        const target = this.targetOf(entry.item.id);
        if (!target) return [];
        const rect = target.getBoundingClientRect();
        return [{ id: entry.item.id, top: rect.top - top, rect }];
      })
      .sort((a, b) => a.top - b.top);
    if (!sections.length) return;
    let index = 0;
    sections.forEach((section, at) => {
      if (section.top <= line) index = at;
    });
    if (host.activateLast && range > 0 && position >= range - 1)
      index = sections.length - 1;
    const current = sections[index]!;
    const end = sections[index + 1]?.top ?? current.top + current.rect.height;
    const span = end - current.top;
    host.sectionRatio =
      span > 0 ? Math.min(1, Math.max(0, (line - current.top) / span)) : 0;
    if (host.trackRead)
      for (const passed of sections.slice(0, index)) host.applyMarkRead(passed.id);
    if (host.lockedUntil) return;
    const visible = host.multiple
      ? sections
          .filter(
            (section, at) =>
              section.top < height && (sections[at + 1]?.top ?? Infinity) > 0,
          )
          .map((section) => section.id)
      : [current.id];
    this.applyActivate(current.id, visible);
  }

  private applyActivate(id: string, values = [id]): void {
    const host = getAnchorHost(this);
    if (id === host.value && values.join() === host.values.join()) return;
    host.value = id;
    host.values = values;
    const detail = { value: id, values };
    host.emitValue('value-change', id);
    host.emitValue('change', detail);
    host.emitValue('active-change', detail);
    if (host.announce === 'polite') {
      const label = this.entries().find((e) => e.item.id === id)?.item.label;
      host.note = host.getText('current', { label: label ?? id });
    }
    if (host.followActive)
      void this.updateComplete.then(() => {
        const list =
          this.renderRoot.querySelector<HTMLElement>('[part="list"]');
        const link = host.getLink(id);
        if (!list || !link) return;
        const delta =
          link.getBoundingClientRect().top - list.getBoundingClientRect().top;
        list.scrollTop += delta - list.clientHeight / 2;
      });
  }

  private get reduced(): boolean {
    const host = getAnchorHost(this);
    if (host.motion === 'reduce' || host.behavior === 'instant') return true;
    return (
      host.motion !== 'full' &&
      !!host.view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );
  }

  private getScrollingAncestors(target: HTMLElement): HTMLElement[] {
    const out: HTMLElement[] = [];
    let node = target.parentElement;
    while (node && node !== this.ownerDocument.documentElement) {
      if (
        node.scrollHeight > node.clientHeight &&
        /auto|scroll/.test(getComputedStyle(node).overflowY)
      )
        out.push(node);
      node = node.parentElement;
    }
    return out;
  }

  private getPosition(target: HTMLElement, box: HTMLElement | null): number {
    const host = getAnchorHost(this);
    const height = box?.clientHeight ?? host.view?.innerHeight ?? 0;
    const rect = target.getBoundingClientRect();
    const current = box?.scrollTop ?? host.view?.scrollY ?? 0;
    const relative = rect.top - (box?.getBoundingClientRect().top ?? 0);
    const offset = host.scrollOffset + host.fixedOffset;
    if (host.block === 'center')
      return current + relative - (height - rect.height) / 2;
    if (host.block === 'end')
      return current + relative - (height - rect.height);
    return current + relative - offset;
  }

  private applyGlide(box: HTMLElement | null, to: number): Promise<void> {
    const host = getAnchorHost(this);
    const view = host.view;
    const write = (top: number) => {
      if (box) box.scrollTop = top;
      else view?.scrollTo?.(view.scrollX, top);
    };
    const from = box?.scrollTop ?? view?.scrollY ?? 0;
    view?.cancelAnimationFrame?.(host.frame);
    if (this.reduced || !host.duration || !view?.requestAnimationFrame) {
      write(to);
      return Promise.resolve();
    }
    return new Promise((done) => {
      const start = performance.now();
      const target = box ?? view;
      let isStopped = false;
      const stop = () => {
        if (host.interruptible) isStopped = true;
      };
      target.addEventListener('wheel', stop, { passive: true });
      target.addEventListener('touchstart', stop, { passive: true });
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / host.duration));
        if (!isStopped) write(from + (to - from) * EASINGS[host.easing](t));
        if (t < 1 && !isStopped) host.frame = view.requestAnimationFrame(step);
        else {
          target.removeEventListener('wheel', stop);
          target.removeEventListener('touchstart', stop);
          done();
        }
      };
      host.frame = view.requestAnimationFrame(step);
    });
  }

  /** Scrolls to a section; resolves `false` when there is none. */
  async goTo(id: string): Promise<boolean> {
    const host = getAnchorHost(this);
    const target = this.targetOf(id);
    if (!target) {
      host.emitValue('error', { id, error: 'missing target' });
      return false;
    }
    host.lockedUntil = host.lockOnClick ? id : '';
    this.applyActivate(id);
    const box = host.scroller;
    if (host.scrollAncestors)
      for (const inner of this.getScrollingAncestors(target).reverse())
        if (inner !== box)
          inner.scrollTop +=
            target.getBoundingClientRect().top -
            inner.getBoundingClientRect().top;
    await this.applyGlide(box, this.getPosition(target, box));
    clearTimeout(host.lockTimer);
    host.lockTimer = setTimeout(() => {
      host.lockedUntil = '';
    }, host.throttle + 100);
    return true;
  }

  /** Scrolls to the section named by the URL hash. @exception default-path */
  private async openHash(): Promise<void> {
    const host = getAnchorHost(this);
    const id = decodeURIComponent(host.view?.location.hash.slice(1) ?? '');
    if (!id || !this.entries().some((entry) => entry.item.id === id)) return;
    if (this.targetOf(id)) {
      await this.goTo(id);
      return;
    }
    if (!host.waitForTarget || typeof MutationObserver === 'undefined') return;
    host.waiting?.disconnect();
    host.waiting = new MutationObserver(() => {
      if (!this.targetOf(id)) return;
      host.waiting?.disconnect();
      void this.goTo(id);
    });
    host.waiting.observe(host.scroller ?? this.ownerDocument.body, {
      childList: true,
      subtree: true,
    });
    setTimeout(() => host.waiting?.disconnect(), host.waitForTarget);
  }

  /** Address of a section on this page. */
  hrefOf(id: string): string {
    const host = getAnchorHost(this);
    const base = host.view?.location.href.replace(/#.*$/, '') ?? '';
    return `${base}#${encodeURIComponent(id)}`;
  }
}
