import { type WarTourBox, type WarTourStep, type WarTourPlacement, holePath, placeCard } from './tour-model.js';
import { getTourHost } from './tour-host.js';
import { WarTourBaseChecklist } from './tour-base-checklist.js';

/** Card geometry, positioning and arrow pointing of the tour. */
export abstract class WarTourBaseGeometry extends WarTourBaseChecklist {
  // ---- layout --------------------------------------------------------------

  private get card(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('.card') ?? null;
  }
  private get bounds(): WarTourBox {
    const view = this.ownerDocument.defaultView;
    const region = this.container
      ? this.ownerDocument.querySelector(this.container)
      : null;
    if (region) {
      const rect = region.getBoundingClientRect();
      return {
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
      };
    }
    return {
      x: 0,
      y: 0,
      width: view?.innerWidth ?? 1024,
      height: view?.innerHeight ?? 768,
    };
  }
  /** Whether the card is shown as a bottom sheet. */
  get isSheet(): boolean {
    const width = this.ownerDocument.defaultView?.innerWidth ?? 1024;
    return this.mobileLayout === 'sheet' && width < this.mobileBreakpoint;
  }
  /** The highlighted boxes, the card side and the card box. */
  getGeometry(): {
    holes: WarTourBox[];
    side: WarTourPlacement;
    card: WarTourBox | null;
  } {
    const host = getTourHost(this);
    const rect = this.card?.getBoundingClientRect();
    return {
      holes: host.boxes.map((box) => ({ ...box })),
      side: host.side,
      card: rect
        ? { x: rect.x, y: rect.y, width: rect.width, height: rect.height }
        : null,
    };
  }
  /** Measures the targets again and moves the overlay and card. */
  position(): void {
    const card = this.card;
    const step = this.current;
    if (!card || !step || this.mode === 'inline') return;
    const bounds = this.bounds;
    this.measureBoxes(step);
    this.drawSpotlight(step, bounds);
    this.placeTourCard(card, step, bounds);
  }
  private measureBoxes(step: WarTourStep): void {
    const host = getTourHost(this);
    const padding = step.padding ?? this.spotlightPadding;
    host.boxes = this.targetElements.map((element) => {
      const rect = element.getBoundingClientRect();
      return {
        x: rect.x - padding,
        y: rect.y - padding,
        width: rect.width + padding * 2,
        height: rect.height + padding * 2,
      };
    });
  }
  private drawSpotlight(step: WarTourStep, bounds: WarTourBox): void {
    const host = getTourHost(this);
    const shape = step.shape ?? this.shape;
    const holes = host.boxes
      .map((box) => holePath(box, shape, this.spotlightRadius, step.path))
      .join('');
    const outer = `M${bounds.x} ${bounds.y}h${bounds.width}v${bounds.height}h${-bounds.width}Z`;
    const dim = this.renderRoot.querySelector<SVGPathElement>('.dim');
    if (dim) {
      dim.setAttribute('d', outer + holes);
      dim.style.setProperty('d', `path("${outer + holes}")`);
    }
    this.renderRoot.querySelector('.ring')?.setAttribute('d', holes);
    const blockers = this.renderRoot.querySelectorAll<HTMLElement>('.blocker');
    blockers.forEach((blocker, i) => {
      const box = host.boxes[i];
      blocker.style.cssText = box
        ? `left:${box.x}px;top:${box.y}px;width:${box.width}px;height:${box.height}px`
        : 'display:none';
    });
  }
  private placeTourCard(
    card: HTMLElement,
    step: WarTourStep,
    bounds: WarTourBox,
  ): void {
    const host = getTourHost(this);
    const size = {
      width: card.offsetWidth || 320,
      height: card.offsetHeight || 180,
    };
    const type = step.type ?? 'card';
    const first = host.boxes[0];
    const at =
      type === 'banner'
        ? { x: bounds.x + 8, y: bounds.y + 8, side: 'top' as const }
        : placeCard(
            first ?? bounds,
            size,
            bounds,
            !first || type === 'modal'
              ? 'center'
              : (step.placement ?? this.placement),
            {
              flip: this.flip,
              align: step.align,
              gap: this.arrow === 'line' ? 40 : 12,
              rtl: this.direction === 'rtl',
            },
          );
    host.side = at.side;
    card.style.left = `${at.x}px`;
    card.style.top = `${at.y}px`;
    card.dataset['side'] = at.side;
    this.pointArrow(first, { x: at.x, y: at.y, ...size }, at.side);
  }
  private pointArrow(
    target: WarTourBox | undefined,
    card: WarTourBox,
    side: WarTourPlacement,
  ): void {
    const arrow = this.renderRoot.querySelector<HTMLElement>('.arrow');
    const line = this.renderRoot.querySelector('.connector');
    const show = Boolean(target) && side !== 'center' && !this.isSheet;
    if (arrow) arrow.hidden = !show;
    line?.setAttribute('visibility', show ? 'visible' : 'hidden');
    if (!show || !target) return;
    const vertical = side === 'top' || side === 'bottom';
    const clamp = (value: number, min: number, max: number) =>
      Math.max(min, Math.min(max, value));
    const x = vertical
      ? clamp(
          target.x + target.width / 2,
          card.x + 12,
          card.x + card.width - 12,
        )
      : card.x > target.x
        ? card.x
        : card.x + card.width;
    const y = vertical
      ? card.y > target.y
        ? card.y
        : card.y + card.height
      : clamp(
          target.y + target.height / 2,
          card.y + 12,
          card.y + card.height - 12,
        );
    if (arrow) {
      arrow.style.left = `${x - 6}px`;
      arrow.style.top = `${y - 6}px`;
    }
    line?.setAttribute('x1', String(x));
    line?.setAttribute('y1', String(y));
    line?.setAttribute(
      'x2',
      String(clamp(x, target.x, target.x + target.width)),
    );
    line?.setAttribute(
      'y2',
      String(clamp(y, target.y, target.y + target.height)),
    );
  }
  /** Keeps the spotlight on a target that moves. */
  private follow(): void {
    const host = getTourHost(this);
    this.later(
      'follow',
      () => {
        if (!this.opened || host.paused) return;
        this.position();
        this.follow();
      },
      250,
    );
  }
}
