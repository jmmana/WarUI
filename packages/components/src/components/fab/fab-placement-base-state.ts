import type { ReactiveController } from 'lit';
import type { FabPlacement } from './fab-placement-leaf.js';
import type { FabEffective, ScrollTrack } from './fab-placement.js';
import type { WarFab } from './war-fab.js';

export const DRAG_START_PX = 6;

export const KEY_STEP = 16;

export const KEY_STEP_LARGE = 64;

export const AVOID_GAP = 8;

export const STORAGE_PREFIX = 'warui:fab:';

export const KEY_PATTERN = /^[\w.:-]{1,64}$/;

export const MOVE_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];


/** Why the FAB is hidden or shown by placement rules. */
export type WarFabVisibilityReason =
  'scroll' | 'route' | 'responsive' | 'embedded';


export const groups = new Map<string, Set<FabPlacement>>();

/** Holds the state fields and shown-state accessors of the fab placement controller. */
export abstract class FabPlacementStateBase {
  scrollHidden = false;

  collapsed = false;

  effective: FabEffective = {
    position: undefined,
    offset: { x: 16, y: 16 },
    size: undefined,
    extended: undefined,
    hidden: false,
  };


  protected routeHidden = false;

  protected embeddedHidden = false;

  protected avoid = 0;

  protected keyboard = 0;

  protected stack = 0;

  protected drag: { x: number; y: number } | undefined;

  protected ready = false;

  protected connected = false;

  protected cleanups: (() => void)[] = [];

  protected track: ScrollTrack = { last: 0, travel: 0 };

  protected collapseTimer: ReturnType<typeof setTimeout> | undefined;

  protected shownBefore = true;

  protected groupName = '';

  protected restored = false;

  protected justDragged = false;

  protected start:
    | {
        id: number;
        px: number;
        py: number;
        x: number;
        y: number;
        moved: boolean;
      }
    | undefined;


  constructor(protected readonly host: WarFab) {
    host.addController(this as unknown as ReactiveController);
  }


  /** Whether placement rules currently show the FAB. */
  get shown(): boolean {
    return !this.scrollHidden && !this.hiddenByRules;
  }


  protected get hiddenByRules(): boolean {
    return this.routeHidden || this.effective.hidden || this.embeddedHidden;
  }


  protected get view(): Window | null {
    return this.host.ownerDocument.defaultView;
  }
}
