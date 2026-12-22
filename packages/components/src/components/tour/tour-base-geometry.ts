import { type WarTourBox, type WarTourPlacement } from './tour-model.js';
import { getTourHost } from './tour-host.js';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import type * as CardFeature from './features/card.js';
import { WarTourBaseChecklist } from './tour-base-checklist.js';

/** Card geometry, positioning and arrow pointing of the tour. */
export abstract class WarTourBaseGeometry extends WarTourBaseChecklist {
  // ---- layout --------------------------------------------------------------

  private get card(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('.card') ?? null;
  }
  /**
   * Whether the card is shown as a bottom sheet.
   * @exception sync-public-contract Synchronous element member; callers: features/card-geometry.ts, features/card.ts.
   */
  get isSheet(): boolean {
    const width = this.ownerDocument.defaultView?.innerWidth ?? 1024;
    return this.mobileLayout === 'sheet' && width < this.mobileBreakpoint;
  }
  /**
   * The highlighted boxes, the card side and the card box.
   * @exception sync-public-contract Synchronous element member; callers: war-tour-catalog.test.ts.
   */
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
    handleFeatureCall<typeof CardFeature>(this, 'card', (card) =>
      card.position(getTourHost(this)),
    );
  }
  /** Keeps the spotlight on a target that moves. */
  private follow(): void {
    handleFeatureCall<typeof CardFeature>(this, 'card', (card) =>
      card.follow(getTourHost(this)),
    );
  }
}
