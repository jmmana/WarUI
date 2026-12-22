import { PageCache } from './paging.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { WarElement } from '../../base/war-element.js';

/** Private state of the data pager shared by every part. */
export abstract class DataPagerBaseState extends WarElement {
  /** The last 50 `war-*` events, oldest first. */
  readonly eventLog: { type: string; detail: unknown }[] = [];

  private paused = false;

  private renders = 0;

  private renderStart = 0;

  private lastRenderMs = 0;

  private tipOpen = false;

  private refocus = false;

  private changes: { from: number; to: number } | undefined;

  private unwatchSize: (() => void) | undefined;

  private unwatchMessages: (() => void) | undefined;

  private internals: ElementInternals | undefined;

  private pageCache = new PageCache<unknown>();

  private registeredGroup: string | undefined;

  private prefetchKey = '';

  private prefetchTimer: ReturnType<typeof setTimeout> | undefined;

  private prefetchOpen = false;

  private failed: { page: number; pageSize: number } | undefined;


  private readonly i18n = new LocalizeController(this);

  private requests = 0;

  private pending: number | undefined;

  private confirmed:
    { page: number; pageSize: number; cursor: string | undefined } | undefined;

  private announcement = '';

  private announced: string | undefined;

  private lastCorrection = '';


  // --- accessibility ---------------------------------------------------------

  /** Joined text of the elements named by an id list. */
  private referenced(ids: string | undefined): string {
    const root = this.getRootNode() as Document | ShadowRoot;
    return (ids ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .map((id) => root.getElementById?.(id)?.textContent?.trim() ?? '')
      .filter(Boolean)
      .join(' ');
  }
}
