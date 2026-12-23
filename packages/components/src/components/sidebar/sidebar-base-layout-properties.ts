import { type WarSidebarItem } from './sidebar-model.js';
import { type PropertyDeclarations } from 'lit';
import { SidebarRenderBase } from './sidebar-base-render.js';

/** Declares the item, collapse, resize and shortcut properties of the sidebar. */
export class SidebarLayoutPropertiesBase extends SidebarRenderBase {
  static override properties: PropertyDeclarations = {
    items: { attribute: false },
    label: { type: String },
    active: { type: String },
    currentPath: { type: String, attribute: 'current-path' },
    collapsible: { type: Boolean, reflect: true },
    collapsed: { type: Boolean, reflect: true },
    overlay: { type: Boolean, reflect: true },
    open: { type: Boolean, reflect: true },
    breakpoint: { type: Number },
    expanded: { attribute: false },
    accordion: { type: Boolean },
    collapsibleGroups: { type: Boolean, attribute: 'collapsible-groups' },
    controlled: { type: Boolean },
    closable: { type: Boolean },
    closed: { type: Boolean, reflect: true },
    hoverExpand: { type: Boolean, attribute: 'hover-expand' },
    hoverDelay: { type: Number, attribute: 'hover-delay' },
    pinnable: { type: Boolean },
    pinned: { type: Boolean, reflect: true },
    resizable: { type: Boolean },
    width: { type: Number },
    minWidth: { type: Number, attribute: 'min-width' },
    maxWidth: { type: Number, attribute: 'max-width' },
    side: { type: String, reflect: true },
    motion: { type: String, reflect: true },
    duration: { type: Number },
    shortcut: { type: String },
    autoCollapse: { type: Number, attribute: 'auto-collapse' },
  };

  /** Items as data; takes precedence over child links and buttons. */
  declare items: readonly WarSidebarItem[] | undefined;

  /** Accessible name of the navigation landmark. */
  declare label: string;

  /** Id of the current item. */
  declare active: string;

  /** Current router path; marks the item with the same `href`. */
  declare currentPath: string;

  /** Shows the button that collapses to icons. */
  declare collapsible: boolean;

  declare collapsed: boolean;

  /** Floats over the page with a backdrop; shown while `open`. */
  declare overlay: boolean;

  declare open: boolean;

  /** Width in pixels below which the sidebar becomes an overlay; 0 disables it. */
  declare breakpoint: number;

  /** Ids of expanded parents. */
  declare expanded: readonly string[];

  /** Only one sibling parent stays open. */
  declare accordion: boolean;

  /** Group headings become buttons that hide their items. */
  declare collapsibleGroups: boolean;

  /** The application owns `active` and `expanded`; the sidebar only emits events. */
  declare controlled: boolean;

  /** Shows a button that hides the sidebar completely. */
  declare closable: boolean;

  declare closed: boolean;

  /** Expands the icon rail while hovered or focused. */
  declare hoverExpand: boolean;

  declare hoverDelay: number;

  /** Shows the pin button; unpinned sidebars rest as a rail that peeks. */
  declare pinnable: boolean;

  declare pinned: boolean;

  /** Adds a draggable, keyboard operable edge. */
  declare resizable: boolean;

  /** Expanded width in pixels; 0 uses the CSS token. */
  declare width: number;

  declare minWidth: number;

  declare maxWidth: number;

  declare side: 'start' | 'end';

  declare motion: 'auto' | 'reduce' | 'full';

  /** Transition length in milliseconds. */
  declare duration: number;

  /** Key combination that toggles the sidebar, for example "mod+b". */
  declare shortcut: string;

  /** Width in pixels below which the sidebar collapses to icons. */
  declare autoCollapse: number;

  constructor() {
    super();

  }
}
