import { LocalizeController } from '../../controllers/localize-controller.js';
import { type FabPlacement } from './fab-placement-controller.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { type Snapshot } from './fab-types.js';
import { isShown, isCollapsed, updatePlacement, applyPositionReset, emitPlacement, getBaseElement } from './fab-placement-state.js';
import { emitMovedAnnouncement, emitAnnouncement, emitKeyAnnouncement, getChangeSummary, getChangeDescription } from './fab-announcements.js';
import { type WarFabMessages } from './fab-messages.js';
import { getText, formatTimestamp } from './fab-i18n.js';
import { getAccessibleName, getFullDescription, getDescription } from './fab-accessibility.js';
import { FabInputBase } from './fab-base-input.js';
import { getFabElement, getFabHost } from './fab-host.js';

/** Holds the placement, locale, announcements and accessible-name logic of the FAB. */
export class FabPlacementLocaleBase extends FabInputBase {
  private readonly localize = new LocalizeController(getFabElement(this));

  /** Created once the placement feature has loaded. */
  private placement: FabPlacement | undefined;

  private live: LiveRegionController | undefined;

  private unwatchTheme: (() => void) | undefined;

  private seen: Snapshot | undefined;

  private summary = '';

  private spokenLocale: string | undefined;

  private isNarrow = false;

  private resizer: ResizeObserver | undefined;

  private announceTimer: ReturnType<typeof setTimeout> | undefined;

  /** True when no placement rule (scroll, route, responsive, embedded) hides the FAB. */
  get shown(): boolean { return isShown(getFabHost(this)); }

  /** True while an `extended` label is collapsed because the page is scrolling. */
  get collapsed(): boolean { return isCollapsed(getFabHost(this)); }

  /** Re-evaluates routes, sections, obstacles and the viewport (call after a router navigation). */
  refreshPlacement(): void { updatePlacement(getFabHost(this)); }

  /** Returns a dragged or keyboard-moved FAB to its `position`. */
  resetPosition(): void { applyPositionReset(getFabHost(this)); }

  /** @internal Fires a placement event; used by the placement controller. */
  emitPlacement(name: string, detail: object): void { emitPlacement(getFabHost(this), name, detail); }

  /** @internal Announces that the FAB was moved. */
  announceMoved(): void { emitMovedAnnouncement(getFabHost(this)); }

  /** Speaks `message` politely; bursts are grouped. Silent when `announce-level="off"`. */
  announce(message: string): void { emitAnnouncement(getFabHost(this), message); }

  /** @internal Announces a built-in message; `verbose` ones need `announce-level="verbose"`. */
  announceKey(key: keyof WarFabMessages, values: Record<string, string | number> = {}, level: 'polite' | 'verbose' = 'polite',): void { emitKeyAnnouncement(getFabHost(this), key, values, level); }

  private resolveText(key: keyof WarFabMessages, values: Record<string, string | number> = {},): string { return getText(getFabHost(this), key, values); }

  /** `timestamp` in the chosen locale, calendar and time zone. */
  get formattedTimestamp(): string { return formatTimestamp(getFabHost(this)); }

  private get accessibleName(): string { return getAccessibleName(getFabHost(this)); }

  /** The FAB and its actions as a sentence. */
  describe(): string { return getFullDescription(getFabHost(this)); }

  /** Words describing the latest change of label, badge, progress or actions. */
  get changeSummary(): string { return getChangeSummary(getFabHost(this)); }

  /** Same as `changeSummary`, and speaks it. */
  describeChanges(): string { return getChangeDescription(getFabHost(this)); }

  private get baseElement(): HTMLElement | null { return getBaseElement(getFabHost(this)); }

  private get description(): string { return getDescription(getFabHost(this)); }
}
