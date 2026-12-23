import { type PropertyDeclarations } from 'lit';
import { TabsProperties1 } from './tabs-properties-1.js';

/** Reactive properties group 2 of the tabs. */
export class TabsProperties2 extends TabsProperties1 {
  static override properties: PropertyDeclarations = {
    loop: { type: Boolean },
    shortcuts: { type: Boolean },
    shortcutKeys: { attribute: false },
    historyLimit: { type: Number, attribute: 'history-limit' },
    position: { type: String, reflect: true },
    scrollButtons: { type: Boolean, attribute: 'scroll-buttons' },
    overflow: { type: String },
    maxVisible: { type: Number, attribute: 'max-visible' },
    fill: { type: String, reflect: true },
    minTabWidth: { type: String, attribute: 'min-tab-width' },
    listWidth: { type: String, attribute: 'list-width' },
    collapsed: { type: Boolean },
    responsive: { type: Boolean },
    breakpoints: { attribute: false },
    fallback: { type: String },
    indicator: { type: String, reflect: true },
    size: { type: String, reflect: true },
    density: { type: String, reflect: true },
    variant: { type: String, reflect: true },
    sticky: { type: Boolean, reflect: true },
    offsetTop: { type: Number, attribute: 'offset-top' },
    align: { type: String, reflect: true },
    keepAlive: { type: Boolean, attribute: 'keep-alive' },
    unloadAfter: { type: Number, attribute: 'unload-after' },
    transition: { type: String, reflect: true },
    duration: { type: Number },
    panelHeight: { type: String, attribute: 'panel-height' },
    keepScroll: { type: Boolean, attribute: 'keep-scroll' },
  };

  /** `next()` and `previous()` wrap around. */
  declare loop: boolean;

  /** Alt plus a number selects that tab. */
  declare shortcuts: boolean;

  /** Extra shortcuts: `KeyboardEvent.code` (with Alt) to tab value. */
  declare shortcutKeys: Record<string, string>;

  /** Number of recent tabs kept for `back()`. */
  declare historyLimit: number;

  /** Side of the content that holds the list. */
  declare position: 'top' | 'bottom' | 'start' | 'end';

  /** Show buttons that scroll the list. */
  declare scrollButtons: boolean;

  /** How extra tabs are handled. */
  declare overflow: 'scroll' | 'menu';

  /** Tabs shown before the more menu. */
  declare maxVisible: number;

  /** Width rule of the tabs. */
  declare fill: 'content' | 'equal' | 'stretch';

  /** Smallest tab width as a CSS length. */
  declare minTabWidth: string;

  /** Width of a vertical list as a CSS length. */
  declare listWidth: string;

  /** Vertical list shows icons only. */
  declare collapsed: boolean;

  /** Change the form by container width. */
  declare responsive: boolean;

  /** Widths below which the accordion or the dropdown is used. */
  declare breakpoints: { accordion?: number; select?: number };

  /** Form used on narrow containers. */
  declare fallback: 'accordion' | 'select';

  /** Selection marker style. */
  declare indicator: 'line' | 'pill' | 'background' | 'slide';

  /** Tab size. */
  declare size: 'sm' | 'md' | 'lg';

  /** Spacing density. */
  declare density: 'compact' | 'comfortable' | 'spacious';

  /** Visual style. */
  declare variant: 'line' | 'card' | 'pill' | 'segmented';

  /** Keep the list visible while the panel scrolls. */
  declare sticky: boolean;

  /** Distance from the top of a sticky list, in pixels. */
  declare offsetTop: number;

  /** Alignment of the tabs in the list. */
  declare align: 'start' | 'center' | 'end';

  /** Hidden panels keep their content. */
  declare keepAlive: boolean;

  /** Milliseconds a hidden panel is kept before it is unloaded. */
  declare unloadAfter: number;

  /** Panel change animation. */
  declare transition: 'none' | 'fade' | 'slide';

  /** Animation duration in milliseconds. */
  declare duration: number;

  /** Fixed panel height as a CSS length; the panel scrolls. */
  declare panelHeight: string;

  /** Restore the scroll position of each panel. */
  declare keepScroll: boolean;

  constructor() {
    super();
    this.loop = false;
    this.shortcuts = false;
    this.shortcutKeys = {};
    this.historyLimit = 20;
    this.position = 'top';
    this.scrollButtons = false;
    this.overflow = 'scroll';
    this.maxVisible = 0;
    this.fill = 'content';
    this.minTabWidth = '';
    this.listWidth = '';
    this.collapsed = false;
    this.responsive = false;
    this.breakpoints = { accordion: 480 };
    this.fallback = 'accordion';
    this.indicator = 'line';
    this.size = 'md';
    this.density = 'comfortable';
    this.variant = 'line';
    this.sticky = false;
    this.offsetTop = 0;
    this.align = 'start';
    this.keepAlive = true;
    this.unloadAfter = 0;
    this.transition = 'none';
    this.duration = 200;
    this.panelHeight = '';
    this.keepScroll = false;
  }
}
