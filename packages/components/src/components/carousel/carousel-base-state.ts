import { type WarCarouselCause, type WarCarouselController, type WarCarouselLayout } from './carousel-model.js';
import { track, vertical, rtl, layered, layout, perView, slides, slideTotal, getSnaps, playing, reducedMotion, getState, createController, asText, resolveText, audit } from './carousel-state.js';
import { getCarouselHost } from './carousel-host.js';
import { type WarCarouselState, type WarCarouselIssue } from './carousel-types.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import type { MessageValues } from '@warlockcode/warui-core';
import { WarKitElement } from '../../base/war-kit-element.js';
import type { WarCarousel } from './war-carousel.js';

/** Holds the runtime state fields and read-only accessors of the carousel. */
export class CarouselStateBase extends WarKitElement {
  protected userChoice: 'play' | 'pause' | null = null;

  protected hovering = false;

  protected focusedInside = false;

  protected offscreen = false;

  protected hiddenTab = false;

  protected moving = false;

  protected frame = 0;

  protected lastCause: WarCarouselCause = 'api';

  protected applied = -1;

  protected viewSince = 0;

  protected lastWheel = 0;

  protected measured = '';

  protected zoom = new Map<number, { x: number; y: number }>();

  protected drag: {
    id: number;
    x: number;
    start: number;
    moved: boolean;
    samples: { t: number; p: number }[];
  } | null = null;

  protected suppressClick = false;

  protected synced: WarCarousel | null = null;

  protected lightbox:
    (HTMLElement & { items: unknown[]; open(i: number): boolean }) | null =
    null;

  protected debugged = false;

  protected controller: WarCarouselController | null = null;

  protected slideCount = 0;

  protected get track(): HTMLElement | null { return track(getCarouselHost(this)); }

  protected get vertical(): boolean { return vertical(getCarouselHost(this)); }

  protected get rtl(): boolean { return rtl(getCarouselHost(this)); }

  protected get layered(): boolean { return layered(getCarouselHost(this)); }

  protected get layout(): WarCarouselLayout { return layout(getCarouselHost(this)); }

  protected get perView(): number { return perView(getCarouselHost(this)); }

  /** The slides as elements, whether slotted or drawn from `items`. */
  get slides(): HTMLElement[] { return slides(getCarouselHost(this)); }

  /** Number of slides, also those not drawn by virtualization. */
  get slideTotal(): number { return slideTotal(getCarouselHost(this)); }

  /** The indexes the carousel can stop at. */
  getSnaps(): number[] { return getSnaps(getCarouselHost(this)); }

  /** Whether autoplay is running right now. */
  get playing(): boolean { return playing(getCarouselHost(this)); }

  protected get reducedMotion(): boolean { return reducedMotion(getCarouselHost(this)); }

  /** What the carousel is doing, for tests and debugging. */
  getState(): WarCarouselState { return getState(getCarouselHost(this)); }

  /** A controller with the same limits as this carousel, for other markup. */
  createController(): WarCarouselController { return createController(getCarouselHost(this)); }

  asText(): string[] { return asText(getCarouselHost(this)); }

  /** The text of a value that may hold one string per language. */
  resolveText(value: string | Record<string, string> | undefined): string { return resolveText(getCarouselHost(this), value); }

  /** Accessibility problems found in the slides, as data. */
  audit(): WarCarouselIssue[] { return audit(getCarouselHost(this)); }

  /** The own locale, else the global default, else the inherited one. */
  override get language(): string {
    return this.locale || WarUIConfig.get().locale || super.language;
  }

  override text(key: string, values: MessageValues = {}): string {
    const global = WarUIConfig.get().i18n?.[key];
    if (this.messages?.[key] !== undefined || global === undefined)
      return super.text(key, values);
    return Object.entries(values).reduce(
      (text, [name, value]) => text.split(`{${name}}`).join(String(value)),
      global,
    );
  }
}
