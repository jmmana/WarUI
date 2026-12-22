import type { PropertyDeclarations } from 'lit';
import { WarMegaMenuBaseLayoutProperties } from './mega-menu-base-layout-properties.js';
import type { WarMegaMenuPanel, WarMegaMenuPoint, WarMegaMenuItem } from './mega-menu-model.js';

/** Private state shared by every part of the mega menu. */
export abstract class WarMegaMenuBaseState extends WarMegaMenuBaseLayoutProperties {
  /** The panel triggers: reactive, so setting one loads the panel feature. */
  static override properties: typeof WarMegaMenuBaseLayoutProperties.properties & PropertyDeclarations = {
    ...WarMegaMenuBaseLayoutProperties.properties,
    opened: { state: true },
    isMobileOpen: { state: true },
    query: { state: true },
  };

  private moreOpen = false;
  declare private opened: string;
  private tabs = new Map<string, string>();
  private pins = new Set<string>();
  private loaded = new Map<string, WarMegaMenuPanel>();
  private loadState = new Map<string, 'loading' | 'error'>();
  private collapsedNow = false;
  declare private isMobileOpen: boolean;
  private drill = '';
  private sub = '';
  declare private query: string;
  private card: { text: string; x: number; y: number } | null = null;
  private visibleCount = -1;
  private fitKey = '';
  private hostW = 0;
  private timer = 0;
  private typed = '';
  private typedAt = 0;
  private lastPointer: WarMegaMenuPoint = { x: 0, y: 0 };
  private leavePoint: WarMegaMenuPoint | null = null;
  private lastScroll = 0;
  private markup: WarMegaMenuItem[] = [];
  private observer: ResizeObserver | undefined;
  private mutations: MutationObserver | undefined;
  private usage: {
    counts: Record<string, number>;
    recent: { id: string; label: string; href: string }[];
  } = { counts: {}, recent: [] };
  private active = 0;
  private lastTrigger: HTMLElement | null = null;

  /** Sets the reactive state. @exception default-path */
  constructor() {
    super();
    this.opened = '';
    this.isMobileOpen = false;
    this.query = '';
  }
}
