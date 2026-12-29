/** Everything of the theming that is downloaded on demand (CALENDAR-A19). */
import { getCalendarStylesheet, getCalendarThemeCss } from '@warlockcode/warui-themes';
import type { EventApi } from '../events.js';
import { CALENDAR_THEMES } from '../theme-registry.js';
import { CalendarCascade, type CascadeMode } from './cascade.js';
import { applyEventLook } from './event-looks.js';
import { computeMotion, type CalendarMotion, type MotionInput } from './motion.js';
import { applyParts, type PartContext } from './parts.js';
import { CalendarPortal } from './portal.js';
import { applySlots } from './slots.js';
import { getCalendarTokens, syncInvalidTokens } from './tokens.js';
import type { CalendarThemingOptions } from './theme-options.js';

export type ThemeLayerOptions = CalendarThemingOptions & MotionInput & { theme: string; density: string; view: string; tokens: Record<string, string>; slotHeight: number };

/** The members of the calendar the layer works with. */
export interface CalendarThemeHost {
  readonly root: HTMLElement | null;
  readonly resolved: ThemeLayerOptions;
  getEventById(id: string): EventApi | null;
  /** What the developer passed, without the defaults. */
  readonly baseInput: { theme?: unknown };
  readonly pinnedInput: { theme?: unknown };
  /** The private method that decides how programmatic scrolls move. */
  behavior(requested?: 'auto' | 'smooth' | 'instant'): 'auto' | 'smooth' | 'instant';
  readonly emitter: { emit(type: 'themechange' | 'densitychange' | 'transitionstart' | 'transitionend', detail: object): unknown };
  setOptions(options: { slotHeight: number }): void;
}

export class CalendarThemeLayer {
  private isLayered = false;
  private mode: CascadeMode | undefined;
  private seen: { theme?: string; density?: string } = {};
  /** The `slotHeight` option before a `slot-height` token replaced it. */
  private baseSlotHeight: number | undefined;
  private viewTokens: string[] = [];
  private invalid: string[] = [];
  private viewClass = '';
  private viewStyle: string[] = [];
  private readonly portal = new CalendarPortal();
  private cascade: CalendarCascade | undefined;
  private observer: MutationObserver | undefined;
  private query: MediaQueryList | undefined;
  private styles: HTMLStyleElement[] = [];
  private readonly handleSystem = (): void => this.refresh();

  private readonly host: CalendarThemeHost;

  constructor(calendar: object) {
    this.host = calendar as CalendarThemeHost;
    this.setScrollBehavior();
  }

  /** `reducedMotion: 'always'` and `'never'` also decide programmatic scrolls. */
  private setScrollBehavior(): void {
    const original = this.host.behavior.bind(this.host);
    this.host.behavior = (requested = 'auto') => {
      const mode = this.host.resolved.reducedMotion;
      if (mode === 'always') return requested === 'smooth' ? 'auto' : requested;
      return mode === 'never' ? requested : original(requested);
    };
  }

  /** With layers and no `theme` given, the light theme applies; `auto` follows the system when asked for. */
  private getRequestedTheme(root: HTMLElement, o: ThemeLayerOptions): string {
    if (this.host.baseInput.theme !== undefined || this.host.pinnedInput.theme !== undefined) return o.theme;
    const scoped = root.parentElement?.closest('[data-war-theme]')?.getAttribute('data-war-theme');
    return scoped ?? (o.styling === 'layers' ? 'light' : o.theme);
  }

  /** Endless animations (the loading bar) stop when motion is off. */
  private syncAnimations(root: HTMLElement): void {
    const motion = computeMotion(root, this.host.resolved);
    if (!motion.isReduced && motion.duration > 0) return;
    for (const animation of root.getAnimations?.({ subtree: true }) ?? []) {
      if (animation.effect?.getTiming().iterations === Infinity) animation.cancel();
    }
  }

  /** `setTheme()` was called: the tokens of the theme are applied from now on. */
  handleThemeRequest(): void {
    this.isLayered = true;
    this.refresh();
  }

  refresh(): void {
    const root = this.host.root;
    if (root) this.apply(root);
  }

  apply(root: HTMLElement): void {
    const o = this.host.resolved;
    this.isLayered ||= o.styling === 'layers' || !/^(auto|light|dark)$/.test(o.theme);
    this.setWatchers(root);
    this.applyAttributes(root, o);
    this.applyStylesheet(root, o);
    this.applyViewStyle(root, o);
    const today = root.querySelector<HTMLElement>('[aria-current="date"][data-date]')?.dataset.date;
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
    const context: PartContext = { view: o.view, today: today?.slice(0, 10) ?? local, getEvent: (id) => this.host.getEventById(id) };
    applyParts(root, o.classNames ?? {}, context);
    this.applyEvents(root, o);
    applySlots(root, o.slots ?? {}, o.slotProps ?? {}, context, () => getCalendarTokens(root));
    this.applyCascade(root, o);
    this.invalid = syncInvalidTokens(root, this.invalid);
    this.syncAnimations(root);
    this.portal.apply(root, o.portalContainer);
    this.syncSlotHeight(root);
    this.observer?.takeRecords();
  }

  getComputedTokens(): Record<string, string> {
    const root = this.host.root;
    return root ? getCalendarTokens(root) : {};
  }

  computeMotion(): CalendarMotion {
    return computeMotion(this.host.root!, this.host.resolved);
  }

  handleTransition(animation: Animation, type: 'view' | 'navigation'): void {
    this.host.emitter.emit('transitionstart', { type });
    const done = (): void => {
      this.host.emitter.emit('transitionend', { type });
    };
    animation.addEventListener('finish', done, { once: true });
    animation.addEventListener('cancel', done, { once: true });
  }

  destroy(): void {
    this.observer?.disconnect();
    this.query?.removeEventListener('change', this.handleSystem);
    this.portal.destroy();
    for (const style of this.styles) style.remove();
    this.styles = [];
  }

  /** `--war-cal-slot-height`, of the view or of an ancestor, beats the `slotHeight` preset. */
  private syncSlotHeight(root: HTMLElement): void {
    const o = this.host.resolved;
    const own = o.viewStyles?.[o.view]?.tokens?.['slot-height'];
    const value = Number.parseFloat(own ?? root.ownerDocument.defaultView?.getComputedStyle(root).getPropertyValue('--war-cal-slot-height') ?? '');
    const base = this.baseSlotHeight;
    const next = value > 0 ? value : base;
    if (value > 0) this.baseSlotHeight ??= o.slotHeight;
    else this.baseSlotHeight = undefined;
    if (next !== undefined && next !== o.slotHeight) queueMicrotask(() => this.host.setOptions({ slotHeight: next }));
  }

  private setWatchers(root: HTMLElement): void {
    const view = root.ownerDocument.defaultView;
    if (!this.query && view?.matchMedia) {
      this.query = view.matchMedia('(prefers-color-scheme: dark)');
      this.query.addEventListener?.('change', this.handleSystem);
    }
    if (this.observer || !view) return;
    this.observer = new view.MutationObserver(() => this.refresh());
    this.observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'data-selected', 'data-dragging'] });
  }

  private applyAttributes(root: HTMLElement, o: ThemeLayerOptions): void {
    const requested = this.getRequestedTheme(root, o);
    const resolved = requested === 'auto' ? (this.query?.matches ? 'dark' : 'light') : requested;
    const density = o.density === 'normal' ? 'standard' : o.density;
    root.setAttribute('data-war-theme', resolved);
    root.setAttribute('data-war-density', density);
    root.setAttribute('data-war-view', o.view);
    root.toggleAttribute('data-war-reduced', computeMotion(root, o).isReduced);
    root.setAttribute('data-war-motion', o.reducedMotion ?? 'system');
    const theme = `${requested}/${resolved}`;
    if (this.seen.theme && this.seen.theme !== theme) this.host.emitter.emit('themechange', { requested, resolved });
    if (this.seen.density && this.seen.density !== density) this.host.emitter.emit('densitychange', { density });
    this.seen.theme = theme;
    this.seen.density = density;
  }

  /** One `<style>` for the library rules and one for this calendar, only when the look was asked for. */
  private applyStylesheet(root: HTMLElement, o: ThemeLayerOptions): void {
    const isStyled = !o.unstyled && (this.isLayered || o.paletteMap !== null);
    root.toggleAttribute('data-war-styles', isStyled || (!!o.unstyled && this.getStructure(o) !== null));
    if (this.styles.length === 0) {
      const node = root.getRootNode() as ShadowRoot | Document;
      const parent = 'head' in node ? node.head : node;
      this.styles = [0, 1].map(() => root.ownerDocument.createElement('style'));
      parent.prepend(...this.styles);
      this.cascade = new CalendarCascade(`.war-calendar[data-instance="${root.dataset.instance}"]`, this.styles[1]!);
    }
    const tokens = CALENDAR_THEMES.get(o.theme) ?? {};
    const extra = Object.keys(tokens).length > 0 ? getCalendarThemeCss(o.theme, tokens) : '';
    const source = o.unstyled ? (this.getStructure(o) ?? '') : isStyled ? getCalendarStylesheet() + extra : '';
    const css = source.replaceAll('.war-calendar', '.war-calendar[data-war-styles]');
    const style = this.styles[0]!;
    if (style.textContent !== css) style.textContent = css;
  }

  private getStructure(o: ThemeLayerOptions): string | null {
    return typeof o.unstyled === 'object' && o.unstyled?.layout === false ? null : getCalendarStylesheet('structure');
  }

  private applyViewStyle(root: HTMLElement, o: ThemeLayerOptions): void {
    for (const name of this.viewTokens) {
      const global = o.tokens[name];
      if (global === undefined) root.style.removeProperty(`--war-cal-${name}`);
      else root.style.setProperty(`--war-cal-${name}`, global);
    }
    for (const name of this.viewStyle) root.style.removeProperty(name);
    if (this.viewClass) root.classList.remove(...this.viewClass.split(' '));
    const own = o.viewStyles?.[o.view];
    this.viewTokens = Object.keys(own?.tokens ?? {});
    this.viewStyle = Object.keys(own?.style ?? {});
    this.viewClass = own?.class?.trim() ?? '';
    for (const name of this.viewTokens) root.style.setProperty(`--war-cal-${name}`, own!.tokens![name]!);
    for (const name of this.viewStyle) root.style.setProperty(name, own!.style![name]!);
    if (this.viewClass) root.classList.add(...this.viewClass.split(' '));
  }

  private applyEvents(root: HTMLElement, o: ThemeLayerOptions): void {
    for (const el of root.querySelectorAll<HTMLElement>('[data-event-id]')) {
      const event = this.host.getEventById(el.dataset.eventId!);
      if (event) applyEventLook(el, event, o.paletteMap ?? {});
    }
  }

  private applyCascade(root: HTMLElement, o: ThemeLayerOptions): void {
    let mode: CascadeMode | undefined;
    if (o.unstyled) mode = this.getStructure(o) === null ? 'bare' : 'unstyled';
    else if (this.isLayered) mode = 'layers';
    if (mode !== this.mode) this.cascade!.handleRestore(root);
    this.mode = mode;
    if (mode) this.cascade!.apply(root, mode);
  }
}
