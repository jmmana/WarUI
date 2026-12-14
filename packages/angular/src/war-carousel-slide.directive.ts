import {
  Directive,
  ElementRef,
  type EmbeddedViewRef,
  type OnDestroy,
  type OnInit,
  type ProviderToken,
  TemplateRef,
  ViewContainerRef,
  inject,
  input,
} from '@angular/core';

/** What a `*warCarouselSlide` template can read. */
export interface WarCarouselSlideContext {
  $implicit: number;
  index: number;
  active: boolean;
}

type CarouselElement = HTMLElement & {
  activeIndex: number;
  aspectRatio?: string;
  slides?: HTMLElement[];
};

/**
 * Structural directive for heavy slides:
 * `<div *warCarouselSlide="let index = index; let active = active">...</div>`.
 * It puts a placeholder slide in the carousel and creates the embedded view only
 * while the slide is within `preloadAdjacent` slides of the active one, so a
 * carousel of fifteen charts mounts three. With `keep="destroy"` the view is
 * destroyed again when the slide leaves that window; otherwise it stays cached.
 * The placeholder keeps the carousel's `aspectRatio`, so nothing shifts when the
 * view is created, and it carries the slide's `aria-label` ("3 of 10") from the
 * start.
 */
@Directive({
  selector: '[warCarouselSlide]',
  standalone: true,
})
export class WarCarouselSlideDirective implements OnInit, OnDestroy {
  /** How many slides on each side of the active one are instantiated. */
  readonly warCarouselSlidePreloadAdjacent = input<number>(1);
  /** `cache` keeps an instantiated view; `destroy` removes it outside the window. */
  readonly warCarouselSlideKeep = input<'cache' | 'destroy'>('cache');

  private readonly template = inject(
    TemplateRef as unknown as ProviderToken<
      TemplateRef<WarCarouselSlideContext>
    >,
  );
  private readonly container = inject(ViewContainerRef);
  private readonly anchor = inject(
    ElementRef as unknown as ProviderToken<ElementRef<Comment>>,
  );
  private view: EmbeddedViewRef<WarCarouselSlideContext> | undefined;
  private slide: HTMLElement | undefined;
  private carousel: CarouselElement | undefined;
  private readonly onChange = () => this.sync();

  // Type guard only: it lets templates infer the context, so its parameters are unused.
  /* eslint-disable @typescript-eslint/no-unused-vars */
  static ngTemplateContextGuard(
    _directive: WarCarouselSlideDirective,
    _context: unknown,
  ): _context is WarCarouselSlideContext {
    return true;
  }
  /* eslint-enable @typescript-eslint/no-unused-vars */

  ngOnInit(): void {
    const anchor = this.anchor.nativeElement;
    const parent = anchor.parentElement as CarouselElement | null;
    if (!parent) return;
    this.carousel = parent;
    const slide = anchor.ownerDocument.createElement('div');
    slide.setAttribute('data-war-lazy-slide', '');
    slide.style.display = 'block';
    anchor.before(slide);
    this.slide = slide;
    parent.addEventListener('war-slide-change', this.onChange);
    // The carousel numbers its slides once it has seen its children.
    queueMicrotask(() => this.sync());
    this.sync();
  }

  /** Position of this slide among the carousel's slides, or -1. */
  private position(): number {
    const { carousel, slide } = this;
    if (!carousel || !slide) return -1;
    const siblings = carousel.slides ?? [...carousel.children];
    return siblings.indexOf(slide);
  }

  private sync(): void {
    const { carousel, slide } = this;
    if (!carousel || !slide) return;
    const index = this.position();
    if (index < 0) return;
    const active = Number(carousel.activeIndex) || 0;
    const reach = Math.max(0, this.warCarouselSlidePreloadAdjacent());
    const inWindow = Math.abs(index - active) <= reach;
    const ratio = carousel.aspectRatio;
    if (!this.view && ratio && ratio !== 'auto')
      slide.style.aspectRatio = ratio;
    if (inWindow && !this.view) {
      this.view = this.container.createEmbeddedView(this.template, {
        $implicit: index,
        index,
        active: index === active,
      });
      this.view.detectChanges();
      for (const node of this.view.rootNodes) slide.append(node as Node);
      slide.setAttribute('data-war-mounted', '');
    } else if (this.view) {
      if (!inWindow && this.warCarouselSlideKeep() === 'destroy') {
        this.view.destroy();
        this.view = undefined;
        slide.removeAttribute('data-war-mounted');
        slide.replaceChildren();
      } else {
        this.view.context.index = index;
        this.view.context.$implicit = index;
        this.view.context.active = index === active;
        this.view.markForCheck();
      }
    }
  }

  ngOnDestroy(): void {
    this.carousel?.removeEventListener('war-slide-change', this.onChange);
    this.view?.destroy();
    this.slide?.remove();
  }
}
