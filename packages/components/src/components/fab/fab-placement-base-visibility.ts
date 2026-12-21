import { AUTO_AVOID_SELECTOR, resolveResponsive, parsePosition, parseResponsive, parsePrintHidden, isEmbedded, parseShowIn, isShownIn, computeKeyboardInset, type Box, computeAvoidInset, parseZIndex } from './fab-placement.js';
import { type WarFabVisibilityReason, AVOID_GAP } from './fab-placement-base-state.js';
import { FabPlacementScrollBase } from './fab-placement-base-scroll.js';


/** Holds the show-in rules, avoidance and position application of the fab placement controller. */
export abstract class FabPlacementVisibilityBase extends FabPlacementScrollBase {

  /** Implemented by a later class of the chain. */
  protected abstract restackAll(): void;

  /** Implemented by a later class of the chain. */
  protected abstract clampDrag(): void;
  protected override visibilityChanged(reason: WarFabVisibilityReason): void {
    this.apply();
    this.restackAll();
    const shown = this.shown;
    if (shown === this.shownBefore) return;
    this.shownBefore = shown;
    if (this.ready)
      this.host.emitPlacement('visibility-change', { visible: shown, reason });
  }


  // ----- evaluation -----

  protected override avoidSelector(): string {
    const value = (this.host.avoid ?? '').trim();
    if (value === '' || value === 'none' || value === 'false') return '';
    return value
      .split(',')
      .map((part) =>
        part.trim() === 'auto' ? AUTO_AVOID_SELECTOR : part.trim(),
      )
      .filter(Boolean)
      .join(', ');
  }


  /** Elements matching a selector list; an invalid entry is skipped without hiding the others. */
  protected query(selector: string): Element[] {
    const found = new Set<Element>();
    for (const part of selector.split(',')) {
      if (!part.trim()) continue;
      try {
        for (const element of this.host.ownerDocument.querySelectorAll(part))
          found.add(element);
      } catch {
        // Invalid selectors match nothing.
      }
    }
    return [...found];
  }


  protected override evaluate(): void {
    const host = this.host;
    const view = this.view;
    const width = view?.innerWidth ?? 0;
    const before = JSON.stringify(this.effective);
    this.effective = resolveResponsive(
      { position: parsePosition(host.position), offset: host.offset },
      parseResponsive(host.responsive),
      width,
    );
    const previous = { embedded: this.embeddedHidden, route: this.routeHidden };
    const printRule = parsePrintHidden(host.printHidden);
    this.embeddedHidden = printRule === 'all' && !!view && isEmbedded(view);
    const rules = parseShowIn(host.showIn);
    const path = host.route ?? view?.location?.pathname ?? '/';
    this.routeHidden =
      rules.length > 0 &&
      !isShownIn(rules, {
        path,
        section: (selector) => this.sectionVisible(selector),
      });
    const positioned = this.effective.position !== undefined;
    this.keyboard =
      positioned && host.safeArea && view && host.mode !== 'anchored'
        ? computeKeyboardInset(view, view.visualViewport)
        : 0;
    this.avoid = positioned ? this.computeAvoid() : 0;
    this.clampDrag();
    this.apply();
    if (JSON.stringify(this.effective) !== before) host.requestUpdate();
    if (previous.route !== this.routeHidden) this.visibilityChanged('route');
    else if (previous.embedded !== this.embeddedHidden)
      this.visibilityChanged('embedded');
    else this.visibilityChanged('responsive');
    this.restackAll();
  }


  protected sectionVisible(selector: string): boolean {
    const height = this.view?.innerHeight ?? 0;
    return this.query(selector).some((element) => {
      const rect = element.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < height;
    });
  }


  protected computeAvoid(): number {
    const selector = this.avoidSelector();
    const position = this.effective.position;
    if (!selector || !position || !position.startsWith('bottom')) return 0;
    const host = this.host;
    const view = this.view as Window;
    const anchored = host.mode === 'anchored';
    const parent = host.offsetParent;
    const edge =
      anchored && parent
        ? parent.getBoundingClientRect().bottom
        : view.innerHeight;
    const own = host.getBoundingClientRect();
    const boxes: Box[] = this.query(selector)
      .filter((element) => !element.contains(host) && !host.contains(element))
      .map((element) => element.getBoundingClientRect());
    const base = this.effective.offset.y + this.keyboard;
    const inset = computeAvoidInset(own, boxes, edge, base, AVOID_GAP);
    if (inset !== this.avoid)
      this.host.emitPlacement('avoid-change', { inset });
    return inset;
  }


  // ----- applying results to the host -----

  protected override apply(): void {
    const host = this.host;
    const { position, offset } = this.effective;
    const flag = (name: string, on: boolean) => host.toggleAttribute(name, on);
    const variable = (name: string, value: string | undefined) => {
      if (value === undefined) host.style.removeProperty(name);
      else if (host.style.getPropertyValue(name) !== value)
        host.style.setProperty(name, value);
    };
    if (position) host.setAttribute('data-position', position);
    else host.removeAttribute('data-position');
    flag('data-anchored', host.mode === 'anchored');
    flag('data-hidden', this.hiddenByRules);
    flag('data-scroll-hidden', this.scrollHidden);
    flag('data-collapsed', this.collapsed);
    flag('data-no-safe-area', !host.safeArea);
    flag('data-embedded', this.embeddedHidden);
    flag('data-print-hidden', parsePrintHidden(host.printHidden) !== 'none');
    flag('data-dragged', this.drag !== undefined);
    const layer = parseZIndex(host.zIndex);
    flag('data-layer', layer !== undefined);
    variable(
      '--war-fab-layer',
      layer === undefined ? undefined : String(layer),
    );
    variable('--war-fab-place-x', position ? `${offset.x}px` : undefined);
    variable('--war-fab-place-y', position ? `${offset.y}px` : undefined);
    variable('--war-fab-avoid', this.avoid ? `${this.avoid}px` : undefined);
    variable(
      '--war-fab-keyboard',
      this.keyboard ? `${this.keyboard}px` : undefined,
    );
    variable('--war-fab-stack', this.stack ? `${this.stack}px` : undefined);
    variable('--war-fab-drag-x', this.drag ? `${this.drag.x}px` : undefined);
    variable('--war-fab-drag-y', this.drag ? `${this.drag.y}px` : undefined);
  }
}
