import { WarElement } from '../../base/war-element.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { getRatingHost } from './rating-host.js';

/** Private state shared by every part of the rating. */
export abstract class RatingBaseState extends WarElement {
  private unwatchLocale: (() => void) | undefined;

  private unwatchConfig: (() => void) | undefined;

  private unwatchProvider: (() => void) | undefined;

  private unwatchRegistry: (() => void) | undefined;

  private loadedLocale: string | undefined;

  private readonly live = new LiveRegionController(this, { debounce: 0 });

  private motionQuery: MediaQueryList | undefined;

  private warnedName = false;

  private readonly onMotionChange = (event: { matches: boolean }): void => {
    const host = getRatingHost(this);
    host.reduced = event.matches;
  };

  /** True while `value` still mirrors `defaultValue` (nobody set it). */
  private fromDefault = true;

  private derived: number | undefined;

  private flagged = false;


  private unwatchTheme: (() => void) | undefined;

  private themeApplied = false;

  private resolvedTheme = 'light';


  private iconObserver: MutationObserver | undefined;
}
