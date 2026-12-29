import { WarKitElement } from '../../base/war-kit-element.js';
import type {
  DashboardItem,
  DashboardResizeHandle,
} from './dashboard-layout-types.js';
import { DashboardLayoutBaseRender } from './dashboard-layout-base-render.js';

/** Tile class, steps, shortcuts, modality and token properties of the dashboard layout. */
export abstract class DashboardLayoutBaseInteractionProperties extends DashboardLayoutBaseRender {
  static override properties = {
    ...WarKitElement.properties,
    tileClass: { attribute: false },

    unstyled: { type: Boolean, reflect: true },

    editOverlay: { type: Boolean, attribute: 'edit-overlay' },

    moveStep: { type: Number, attribute: 'move-step' },

    resizeStep: { type: Number, attribute: 'resize-step' },

    acceleratorMultiplier: {
      type: Number,
      attribute: 'accelerator-multiplier',
    },

    editShortcut: { type: Boolean, attribute: 'edit-shortcut' },

    focusOnAdd: { type: Boolean, attribute: 'focus-on-add' },

    modality: { state: true },

    tokens: { type: Object },

    strictTokens: { type: Boolean, attribute: 'strict-tokens' },

    serializeTokens: { type: Boolean, attribute: 'serialize-tokens' },

    cacheTileClass: { type: Boolean, attribute: 'cache-tile-class' },

    highContrastAuto: { type: Boolean, attribute: 'high-contrast-auto' },

    partClass: { attribute: 'part-class' },

    resizeHandles: { attribute: false },

    cssLayer: { attribute: 'css-layer' },

    styleInjection: { attribute: 'style-injection' },

    styleNonce: { attribute: 'style-nonce' },

    styleHref: { attribute: 'style-href' },

    opened: { state: true },
  };

  declare tileClass:
    ((item: DashboardItem, state: Record<string, unknown>) => string) | null;

  declare unstyled: boolean;

  declare editOverlay: boolean;

  declare moveStep: number;

  declare resizeStep: number;

  declare acceleratorMultiplier: number;

  declare editShortcut: boolean;

  declare focusOnAdd: boolean;

  declare modality: 'keyboard' | 'pointer' | 'none';

  declare tokens: Record<string, string> | null;

  declare opened: string;

  /** Panel tokens outside `--war-dash-*` are ignored with a warning, and layouts leave tokens out unless `serializeTokens`. @default false */
  declare strictTokens: boolean;

  /** With `strictTokens`, keeps panel tokens in `getLayout()` and layout events. @default false */
  declare serializeTokens: boolean;

  /** Asks `tileClass` again only when the panel, its place or the function changes. @default false */
  declare cacheTileClass: boolean;

  /** With `theme` `auto`, takes high contrast when the system asks for more contrast. @default false */
  declare highContrastAuto: boolean;

  /** The resize handles of a panel: edges and corners; `[]` for none. @default ['se'] */
  declare resizeHandles: readonly DashboardResizeHandle[] | undefined;

  /** Classes added to the parts: a string for all of them, or one per part name. */
  declare partClass: string | Record<string, string> | null;

  /** Puts the built-in styles in cascade layers; a string is the prefix, `''` means `war`. @default false */
  declare cssLayer: boolean | string;

  /** How the built-in styles reach the shadow root. @default 'adopted' */
  declare styleInjection: 'adopted' | 'style-tag' | 'none';

  /** Nonce for the style and link elements the dashboard adds. */
  declare styleNonce: string;

  /** With `styleInjection` `none`, the stylesheet file linked inside the shadow root. */
  declare styleHref: string;

  constructor() {
    super();
    this.tileClass = null;
    this.unstyled = false;
    this.editOverlay = false;
    this.moveStep = 1;
    this.resizeStep = 1;
    this.acceleratorMultiplier = 4;
    this.editShortcut = true;
    this.focusOnAdd = false;
    this.modality = 'none';
    this.tokens = null;
    this.opened = '';
    this.strictTokens = false;
    this.serializeTokens = false;
    this.cacheTileClass = false;
    this.highContrastAuto = false;
    this.partClass = null;
    this.cssLayer = false;
    this.styleInjection = 'adopted';
    this.styleNonce = '';
    this.styleHref = '';
  }
}
