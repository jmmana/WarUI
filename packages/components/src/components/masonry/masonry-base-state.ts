import { type WarMasonryWorkerLike, pack } from './masonry-model.js';
import type { WarMasonryGeometry, WarMasonryItemData } from './masonry-types.js';
import { WarKitElement } from '../../base/war-kit-element.js';

/** Private state shared by every part of the masonry. */
export abstract class MasonryBaseState extends WarKitElement {
  private lastWidth = 0;

  private lastSequence: HTMLElement[] = [];

  private printing = false;

  private degraded = false;

  private composing = false;

  private deferred = false;

  private syncing = false;

  private idleId = 0;

  private scrollFrame = 0;

  private windowRange = { start: 0, end: 0, realised: 0 };

  private printSaved = new Map<string, string>();


  /** How many times the layout was computed. */
  layoutCount = 0;


  private lengths: number[] = [];

  private job = 0;

  private ownWorker: WarMasonryWorkerLike | null = null;

  private workerKey = '';

  private workerResult: {
    key: string;
    result: ReturnType<typeof pack>;
  } | null = null;

  private tracks = 1;

  private geometry = new Map<HTMLElement, WarMasonryGeometry>();

  private positions = new Map<HTMLElement, { x: number; y: number }>();

  private heights = new Map<HTMLElement, number>();

  private payload = new Map<HTMLElement, WarMasonryItemData>();

  private running: Animation[] = [];

  private frame = 0;

  private depth = 0;

  private pendingLayout = false;

  private active = 0;

  private grabbed: HTMLElement | null = null;

  private grabbedFrom = -1;

  private sizes: ResizeObserver | undefined;

  private mutations: MutationObserver | undefined;

  private visibility: IntersectionObserver | undefined;

  private shown = new Set<HTMLElement>();
}
