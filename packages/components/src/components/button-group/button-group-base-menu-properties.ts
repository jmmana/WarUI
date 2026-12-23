import type { PropertyDeclarations } from 'lit';
import { parseList } from './group-selection.js';
import { bool } from './button-group-constants.js';
import type { WarButtonGroupMenu } from './button-group-types.js';
import type {
  WarButtonGroupSplitItem,
  WarButtonGroupToolbarState,
} from './button-group-toolbar.js';
import { ButtonGroupLocalePropertiesBase } from './button-group-base-locale-properties.js';

/** Declares the menu, range, split, roving, option, persistence and toolbar properties of the button group. */
export class ButtonGroupMenuPropertiesBase extends ButtonGroupLocalePropertiesBase {
  static override properties: PropertyDeclarations = {
    openMenu: { state: true },
    overflowed: { state: true },
    narrow: { state: true },
    contentVersion: { state: true },
    pattern: { reflect: true },
    mixedValues: {
      attribute: 'mixed-values',
      converter: { fromAttribute: (value: string | null) => parseList(value) },
    },
    page: { type: Number, reflect: true },
    totalPages: { type: Number, attribute: 'total-pages', reflect: true },
    siblingCount: { type: Number, attribute: 'sibling-count' },
    rangeStart: { attribute: 'range-start', reflect: true },
    rangeEnd: { attribute: 'range-end', reflect: true },
    splitMenu: {
      attribute: 'split-menu',
      converter: {
        fromAttribute: (value: string | null) => {
          if (value === null || value === 'false') return false;
          if (value === '' || value === 'true') return true;
          try {
            const parsed: unknown = JSON.parse(value);
            return Array.isArray(parsed) ? parsed : true;
          } catch {
            return true;
          }
        },
      },
    },
    splitRemember: { converter: bool, attribute: 'split-remember', reflect: true },
    roving: { type: Boolean, reflect: true },
    rovingWrap: { converter: bool, attribute: 'roving-wrap', reflect: true },
    shortcuts: {
      converter: {
        fromAttribute: (value: string | null) =>
          value !== null && value !== 'false',
      },
    },
    options: { attribute: false },
    optionFields: { attribute: false },
    persistKey: { attribute: 'persist-key', reflect: true },
    persistStorage: { attribute: 'persist-storage', reflect: true },
    toolbar: { type: Boolean, reflect: true },
    toolbarPriority: { type: Number, attribute: 'toolbar-priority' },
    toolbarRules: { attribute: false },
    interaction: { type: Boolean, reflect: true },
    splitRemembered: { state: true },
    toolbarState: { state: true },
    rangeInvalid: { state: true },
  };

  declare protected openMenu: WarButtonGroupMenu | null;

  declare protected overflowed: ReadonlySet<Element>;

  declare protected narrow: boolean;

  declare protected contentVersion: number;

  declare pattern: 'none' | 'format' | 'segmented' | 'pager' | 'range';

  declare mixedValues: unknown[] | undefined;

  declare page: number;

  declare totalPages: number;

  declare siblingCount: number;

  declare rangeStart: string | undefined;

  declare rangeEnd: string | undefined;

  declare splitMenu:
    boolean | readonly { value: unknown; label: string; disabled?: boolean; shortcut?: string; data?: unknown }[];

  declare splitRemember: boolean;

  declare roving: boolean;

  declare rovingWrap: boolean;

  declare shortcuts: boolean | Readonly<Record<string, string>>;

  declare options:
    readonly { value: unknown; label?: string; disabled?: boolean; softDisabled?: boolean; pressed?: boolean; mixed?: boolean; tooltip?: string; badge?: string; badgeLabel?: string; shortcut?: string; href?: string; target?: string; priority?: number; section?: boolean; ariaCurrent?: string; data?: unknown; [key: string]: unknown }[] | undefined;

  declare optionFields:
    { value?: string; label?: string; disabled?: string; softDisabled?: string; pressed?: string; mixed?: string; tooltip?: string; badge?: string; badgeLabel?: string; shortcut?: string; href?: string; target?: string; priority?: string; section?: string; ariaCurrent?: string; data?: string } | undefined;

  declare persistKey: string | undefined;

  declare persistStorage: 'local' | 'session' | 'none';

  declare toolbar: boolean;

  declare toolbarPriority: number;

  declare toolbarRules:
    readonly { id?: string; priority: number; minWidth?: number; maxWidth?: number; collapse?: 'overflow' | 'compact' | 'hide' }[] | undefined;

  declare interaction: boolean;

  declare protected splitRemembered: WarButtonGroupSplitItem | null;

  declare protected toolbarState: WarButtonGroupToolbarState;

  declare protected rangeInvalid: boolean;

  constructor() {
    super();
    this.openMenu = null;
    this.overflowed = new Set();
    this.narrow = false;
    this.contentVersion = 0;
    this.pattern = 'none';
    this.page = 1;
    this.totalPages = 1;
    this.siblingCount = 1;
    this.splitMenu = false;
    this.splitRemember = true;
    this.roving = false;
    this.rovingWrap = true;
    this.shortcuts = false;
    this.persistStorage = 'local';
    this.toolbar = false;
    this.toolbarPriority = 0;
    this.interaction = false;
    this.splitRemembered = null;
    this.toolbarState = 'expanded';
    this.rangeInvalid = false;
  }
}
