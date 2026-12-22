import type { WarMegaMenuItem, WarMegaMenuPanel, WarMegaMenuLink, WarMegaMenuPoint } from './mega-menu-model.js';
import { type TemplateResult, nothing } from 'lit';
import type { WarMegaMenu } from './war-mega-menu.js';

/** Private members of WarMegaMenu that the split behavior classes reach through the host view. */
export interface MegaMenuInternals {
  text: (key: string, values?: Record<string, string | number>) => string;
  isolate: (text: string) => TemplateResult | string;
  requestUpdate: () => void;
  direction: string;
  panelLinks: () => HTMLElement[];
  typeahead: (key: string, nodes: HTMLElement[]) => void;
  effectiveTrigger: (item: WarMegaMenuItem) => 'hover' | 'click' | 'both';
  hostW: number;
  collapsedNow: boolean;
  isMobileOpen: boolean;
  drill: string;
  visibleCount: number;
  markup: WarMegaMenuItem[];
  usage: { counts: Record<string, number>; recent: { id: string; label: string; href: string; }[]; };
  loaded: Map<string, WarMegaMenuPanel>;
  opened: string;
  tabs: Map<string, string>;
  pins: Set<string>;
  hasPanel: (item: WarMegaMenuItem) => boolean;
  timer: number;
  sub: string;
  textFor: (value: string | Record<string, string> | undefined) => string;
  linksOf: (item: WarMegaMenuItem) => WarMegaMenuLink[];
  loadState: Map<string, "loading" | "error">;
  card: { text: string; x: number; y: number; } | null;
  lastTrigger: HTMLElement | null;
  query: string;
  lastScroll: number;
  lastPointer: WarMegaMenuPoint;
  leavePoint: WarMegaMenuPoint | null;
  active: number;
  typed: string;
  typedAt: number;
  isCurrent: (href: string | undefined) => boolean;
  handleLinkClick: (link: WarMegaMenuLink, item: WarMegaMenuItem, event: Event) => void;
  renderMenuLink: (link: WarMegaMenuLink, item: WarMegaMenuItem, menuRole: boolean) => TemplateResult;
  clockNow: () => number;
  panelOf: (item: WarMegaMenuItem) => WarMegaMenuPanel;
  fetchPanel: (item: WarMegaMenuItem) => Promise<void>;
  inTrail: (item: WarMegaMenuItem) => boolean;
  badge: (value: string | number | undefined) => TemplateResult | typeof nothing;
  activate: (item: WarMegaMenuItem, event: Event) => void;
  handlePointerEnter: (item: WarMegaMenuItem, event: PointerEvent) => void;
  handlePointerLeave: (event: PointerEvent, from: "item" | "panel") => void;
  readonly handleKey: (event: KeyboardEvent) => void;
  readonly onFocusOut: (event: FocusEvent) => void;
  readonly onMove: (event: PointerEvent) => void;
  readonly handleOutside: (event: PointerEvent) => void;
  readonly onScroll: () => void;
  readonly handleRoute: () => void;
  observer: ResizeObserver | undefined;
  measure: () => void;
  mutations: MutationObserver | undefined;
  readMarkup: () => void;
  fit: () => void;
  renderPlainList: (model: WarMegaMenuItem[], cls: string) => TemplateResult;
  renderMenuItem: (item: WarMegaMenuItem, index: number) => TemplateResult;
  renderSearchBox: () => TemplateResult;
  renderPanelBody: (item: WarMegaMenuItem) => TemplateResult;
  renderBottomBar: (model: WarMegaMenuItem[]) => TemplateResult;
  renderMobile: (model: WarMegaMenuItem[]) => TemplateResult;
  renderNavigation: (model: WarMegaMenuItem[]) => TemplateResult;
}

/** The public surface of WarMegaMenu plus its private members. */
export type MegaMenuHost = Pick<WarMegaMenu, keyof WarMegaMenu> & MegaMenuInternals;

/** Returns the host view of an element, exposing the private members to the split classes. */
export function getMegaMenuHost(element: unknown): MegaMenuHost {
  return element as MegaMenuHost;
}
