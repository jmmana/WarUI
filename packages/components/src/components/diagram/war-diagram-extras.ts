import type { ReactiveController, ReactiveControllerHost } from 'lit';
import {
  DiagramAnimationController,
  DiagramFrameBudget,
  easingToCss,
  type DiagramAnimationClock,
  type DiagramAnimationConfig,
  type DiagramAnimationEvent,
  type DiagramMotionCategory,
  type DiagramResolvedAnimation,
  type DiagramTweenResult,
  type DiagramTweenValues,
} from '@warlockcode/warui-core/diagram/animation';
import {
  createMessageResolver,
  resolveDiagramDirection,
  type DiagramTextDirection,
  type DiagramTextDirectionOption,
  type DiagramMessageResolver,
  type DiagramMessages,
} from '@warlockcode/warui-core/diagram/i18n';
import { sanitizeTokens } from '@warlockcode/warui-core/diagram/theming';
import { closestAttribute } from '../../base/locale-watch.js';
import { DiagramTextLoader } from './diagram-text-loader.js';

/** The pieces of the diagram the extras read and write. */
export interface DiagramExtrasHost extends ReactiveControllerHost, HTMLElement {
  animation: DiagramAnimationConfig;
  locale: string;
  messages: DiagramMessages;
  fallbackLocales: readonly string[];
  showMessageKeys: boolean;
  label: string;
  textDirection: DiagramTextDirectionOption;
  model: {
    nodes: ReadonlyArray<{ id: string; x: number; y: number }>;
    updateNode(id: string, update: { x?: number; y?: number }): void;
  };
  viewport: { x: number; y: number; zoom: number; width: number; height: number };
  setViewport(viewport: { x: number; y: number; zoom: number; width: number; height: number }): void;
}

const rafClock = (win: Window | null): DiagramAnimationClock => ({
  now: () => (win?.performance ?? performance).now(),
  frame: (cb) => {
    const id = win?.requestAnimationFrame((t) => cb(t));
    return () => {
      if (id !== undefined) win?.cancelAnimationFrame(id);
    };
  },
});

/**
 * Animation (A22), localisation and direction (A24) for WarDiagram. Kept out
 * of war-diagram.ts so the large component only carries the hooks.
 */
export class DiagramExtras implements ReactiveController {
  readonly animator: DiagramAnimationController;
  private readonly budget = new DiagramFrameBudget();
  private resolver?: DiagramMessageResolver;
  private resolverKey = '';
  private lastLocale = '';
  private media?: MediaQueryList;
  private readonly onMedia = () => this.animator.setReducedMotion(this.media?.matches ?? false);
  private readonly missing = new Set<string>();
  /** Clock for tests and deterministic screenshots. */
  clock?: DiagramAnimationClock;

  constructor(private readonly host: DiagramExtrasHost) {
    host.addController(this);
    this.animator = new DiagramAnimationController({
      now: () => this.activeClock().now(),
      frame: (cb) => this.activeClock().frame(cb),
    });
    this.animator.on((event) => this.forward(event));
  }

  private activeClock(): DiagramAnimationClock {
    return this.clock ?? rafClock(this.host.ownerDocument.defaultView);
  }

  private forward(event: DiagramAnimationEvent): void {
    const name =
      event.type === 'config-change' ? 'animation-config-change' : `animation-${event.type === 'cancel' ? 'cancel' : event.type}`;
    this.host.dispatchEvent(new CustomEvent(`war-${name}`, { detail: event, bubbles: true, composed: true }));
  }

  hostConnected(): void {
    this.media = this.host.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)');
    this.media?.addEventListener?.('change', this.onMedia);
    this.onMedia();
  }

  hostDisconnected(): void {
    this.media?.removeEventListener?.('change', this.onMedia);
    this.animator.finishAll();
  }

  hostUpdate(): void {
    this.animator.setConfig(this.host.animation ?? {});
    this.onMedia();
  }

  hostUpdated(): void {
    const host = this.host;
    const dir = this.getDirection();
    if (host.getAttribute('dir') !== dir) host.setAttribute('dir', dir);
    // Without its own `locale` the diagram follows the page, so `lang` is left alone.
    if (host.locale && host.getAttribute('lang') !== host.locale)
      host.setAttribute('lang', host.locale);
    const cfg = this.animator.resolve();
    host.style.setProperty('--war-diagram-motion-duration', `${cfg.duration}ms`);
    host.style.setProperty('--war-diagram-motion-easing', easingToCss(this.host.animation?.easing));
    if (this.lastLocale && this.lastLocale !== this.localeTag)
      host.dispatchEvent(
        new CustomEvent('war-locale-change', {
          detail: { previous: this.lastLocale, next: this.localeTag },
          bubbles: true,
          composed: true,
        }),
      );
    this.lastLocale = this.localeTag;
  }

  // Animation API

  /** Reports a frame duration (ms); slow frames degrade animation, fast ones recover it. */
  reportFrame(ms: number): boolean {
    const degraded = this.budget.push(ms);
    this.animator.setDegraded(degraded);
    return degraded;
  }

  setAnimationEnabled(enabled: boolean): void {
    this.host.animation = { ...this.host.animation, enabled };
    this.animator.setConfig(this.host.animation);
  }

  isAnimationEnabled(): boolean {
    return this.animator.isEnabled();
  }

  getResolvedAnimation(category?: DiagramMotionCategory): DiagramResolvedAnimation {
    return this.animator.resolve(category);
  }

  /** Tweens any numeric properties. The promise resolves with how the tween ended. */
  animate(
    key: string,
    from: DiagramTweenValues,
    to: DiagramTweenValues,
    onFrame: (values: DiagramTweenValues, progress: number) => void,
    category?: DiagramMotionCategory,
  ): Promise<DiagramTweenResult> {
    return this.animator.tween({ key, from, to, onFrame, category });
  }

  /** Moves nodes to `targets`, animating from where they are now (layout category). */
  animateNodes(targets: ReadonlyMap<string, { x: number; y: number }>): Promise<DiagramTweenResult[]> {
    const host = this.host;
    return Promise.all(
      [...targets].map(([id, to]) => {
        const node = host.model.nodes.find((n) => n.id === id);
        if (!node) return Promise.resolve({ key: id, outcome: 'skipped', values: to } as DiagramTweenResult);
        return this.animator.tween({
          key: `node:${id}`,
          category: 'layout',
          from: { x: node.x, y: node.y },
          to: { x: to.x, y: to.y },
          onFrame: (v) => {
            host.model.updateNode(id, { x: v.x, y: v.y });
            host.requestUpdate();
          },
        });
      }),
    );
  }

  /** Called by runLayout: the nodes already sit at the final positions; glide from `before`. */
  layoutFrom(before: ReadonlyMap<string, { x: number; y: number }>): void {
    if (!this.animator.isEnabled()) return;
    const targets = new Map<string, { x: number; y: number }>();
    for (const n of this.host.model.nodes) {
      const b = before.get(n.id);
      if (b && (b.x !== n.x || b.y !== n.y)) {
        targets.set(n.id, { x: n.x, y: n.y });
        this.host.model.updateNode(n.id, { x: b.x, y: b.y });
      }
    }
    void this.animateNodes(targets);
  }

  /** Pan and zoom to `target` with the viewport category easing. */
  animateViewport(target: { x: number; y: number; zoom: number }): Promise<DiagramTweenResult> {
    const host = this.host;
    const v = host.viewport;
    return this.animator.tween({
      key: 'viewport',
      category: 'viewport',
      from: { x: v.x, y: v.y, zoom: v.zoom },
      to: target,
      onFrame: (n) => host.setViewport({ ...host.viewport, x: n.x!, y: n.y!, zoom: n.zoom! }),
    });
  }

  // Theming

  private appliedTokens = new Set<string>();

  /** Overrides --war-diagram-* tokens on this diagram only; unsafe values are rejected and returned. */
  setTokens(tokens: Readonly<Record<string, string>>): string[] {
    for (const name of this.appliedTokens) this.host.style.removeProperty(`--war-diagram-${name}`);
    this.appliedTokens.clear();
    const { tokens: safe, rejected } = sanitizeTokens(tokens);
    for (const [name, value] of Object.entries(safe)) {
      this.host.style.setProperty(`--war-diagram-${name}`, value);
      this.appliedTokens.add(name);
    }
    this.host.dispatchEvent(new CustomEvent('war-theme-tokens-change', { detail: { tokens: safe, rejected }, bubbles: true, composed: true }));
    return rejected;
  }

  getOverriddenTokens(): string[] {
    return [...this.appliedTokens];
  }

  // Localisation

  private getResolver(): DiagramMessageResolver {
    const h = this.host;
    const key = JSON.stringify([this.localeTag, h.messages, h.fallbackLocales, h.showMessageKeys]);
    if (!this.resolver || key !== this.resolverKey) {
      this.resolverKey = key;
      this.resolver = createMessageResolver({
        locale: this.localeTag,
        overrides: h.messages,
        fallbackLocales: h.fallbackLocales,
        dictionaries: this.texts.messages,
        showKeys: h.showMessageKeys,
        onMissing: (info) => {
          const id = `${info.locale}\u0000${info.key}`;
          if (this.missing.has(id)) return;
          this.missing.add(id);
          h.dispatchEvent(new CustomEvent('war-missing-message', { detail: info, bubbles: true, composed: true }));
        },
      });
      if (this.resolver.chain.includes('es')) {
        this.texts.load(() => {
          this.resolver = undefined;
          h.requestUpdate();
        });
      }
    }
    return this.resolver;
  }

  private readonly texts = new DiagramTextLoader();

  /** Changes when the texts of the names arrive, for cached drawings. */
  get textsReady(): boolean {
    return this.texts.messages !== undefined;
  }

  /** A built-in text: the message the page or the language has, else `english`. */
  getText(key: string, english: string, params?: Readonly<Record<string, string | number>>): string {
    const resolver = this.getResolver();
    const known = this.host.showMessageKeys || resolver.source(key) !== null;
    return known ? resolver.t(key, params) : english;
  }

  /** The `label`, translated while it is the default one. */
  getLabel(): string {
    const { label } = this.host;
    return label === 'Diagram' ? this.getText('canvas.label', label) : label;
  }

  /** Resolves a chrome string through the messages dictionary. */
  t(key: string, params?: Readonly<Record<string, string | number>>): string {
    return this.getResolver().t(key, params);
  }

  /** The `locale` property, or the `lang` around the element. */
  private get localeTag(): string {
    return this.host.locale || closestAttribute(this.host, 'lang') || 'en';
  }

  setLocale(locale: string): void {
    this.host.locale = locale;
  }

  getDirection(): DiagramTextDirection {
    return resolveDiagramDirection(this.host.textDirection, this.localeTag);
  }
}
