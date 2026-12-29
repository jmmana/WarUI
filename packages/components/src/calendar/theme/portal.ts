/** Popovers rendered in `portalContainer` with the theme and density of their calendar (F24). */
const COPIED = ['data-war-theme', 'data-war-density', 'data-war-styles', 'data-war-reduced', 'data-theme', 'dir'];

export class CalendarPortal {
  private host: HTMLElement | undefined;

  apply(root: HTMLElement, container: HTMLElement | null): void {
    if (!container) return this.destroy();
    const popovers = root.querySelectorAll<HTMLElement>('[data-part="popover"]');
    if (popovers.length > 0) {
      const place = popovers[0]!.getBoundingClientRect();
      this.host?.remove();
      this.host = root.ownerDocument.createElement('div');
      this.host.className = 'war-calendar';
      this.host.style.cssText = `position:fixed;z-index:1000;top:${place.top}px;left:${place.left}px;inline-size:${place.width}px`;
      this.host.dataset.instance = root.dataset.instance ?? '';
      this.host.append(...popovers);
      container.append(this.host);
    }
    if (!this.host) return;
    if (this.host.childElementCount === 0) return this.destroy();
    for (const name of COPIED) {
      const value = root.getAttribute(name);
      if (value === null) this.host.removeAttribute(name);
      else this.host.setAttribute(name, value);
    }
    for (const property of Array.from({ length: root.style.length }, (_, i) => root.style.item(i)).filter((name) => name.startsWith('--'))) {
      this.host.style.setProperty(property, root.style.getPropertyValue(property));
    }
  }

  destroy(): void {
    this.host?.remove();
    this.host = undefined;
  }
}
