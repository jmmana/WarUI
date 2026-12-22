import type { WarSelectGroupContext } from './select-display.js';
import type { PropertyDeclarations } from 'lit';
import { WarElement } from '../../base/war-element.js';


/** Option rendering, mobile and internal host state properties of the select. */
export abstract class SelectElementState extends WarElement {
  static override properties: PropertyDeclarations = {
    optionDescription: { attribute: 'option-description' },
    optionIcon: { attribute: 'option-icon' },
    optionBadge: { attribute: 'option-badge' },
    checkIndicator: { type: Boolean, attribute: 'check-indicator' },
    renderGroup: { attribute: false },
    renderEmpty: { attribute: false },
    sort: {},
    collation: { attribute: false },
    density: { reflect: true },
    selectOn: { attribute: 'select-on' },
    mobileMode: { attribute: 'mobile-mode' },
    mobileBreakpoint: { type: Number, attribute: 'mobile-breakpoint' },
    scrollBehavior: { attribute: 'scroll-behavior' },
    outsideIgnore: { attribute: false },
    returnFocus: { attribute: false },
    loadOnOpen: { attribute: 'load-on-open' },
    hideWhenClipped: { type: Boolean, attribute: 'hide-when-clipped' },
    hostLabel: { attribute: 'aria-label' },
    labelledBy: { attribute: 'aria-labelledby' },
    describedBy: { attribute: 'aria-describedby' },
    hostInvalid: { attribute: 'aria-invalid' },
    active: { state: true },
    typedQuery: { state: true },
    appliedQuery: { state: true },
    loaded: { state: true },
    pending: { state: true },
    loadFailed: { state: true },
    announcement: { state: true },
    reveal: { state: true },
    resolved: { state: true },
    formDisabled: { state: true },
    notice: { state: true },
    expandedTags: { state: true },
    created: { state: true },
    draft: { state: true },
    creating: { state: true },
    scrolled: { state: true },
    vetoPending: { state: true },
    pendingTimeout: { type: Number, attribute: 'pending-timeout' },
  };

  declare optionDescription:
    string | ((option: unknown, index: number) => unknown);

  declare optionIcon: string | ((option: unknown, index: number) => unknown);

  declare optionBadge: string | ((option: unknown, index: number) => unknown);

  declare checkIndicator: boolean;

  declare renderGroup:
    | ((
        group: string,
        count: number,
        context: WarSelectGroupContext,
      ) => unknown)
    | undefined;

  declare renderEmpty: ((query: string) => unknown) | undefined;

  declare sort: 'none' | 'asc' | 'desc';

  declare collation: Intl.CollatorOptions | undefined;

  /** `pointerup` picks on release over the pressed option; dragging away cancels. */
  declare selectOn: 'click' | 'pointerup';

  declare density: 'default' | 'compact' | 'comfortable';

  /** Presentation on viewports narrower than `mobileBreakpoint`. */
  declare mobileMode: 'dropdown' | 'sheet' | 'fullscreen';

  declare mobileBreakpoint: number;

  /** What page scrolling does while the list is open. */
  /** Elements or selectors whose clicks do not count as outside. */
  declare outsideIgnore: readonly (string | Element)[];

  /** Where focus goes after the list closes: true (trigger), false, an element or a function. */
  declare returnFocus:
    | boolean
    | HTMLElement
    | ((reason: string) => HTMLElement | null | undefined);

  /** `once` keeps the first loaded list instead of loading on every open. */
  declare loadOnOpen: 'always' | 'once';

  declare scrollBehavior: 'reposition' | 'close' | 'block';

  /** Closes the list when scrolling clips the trigger out of view. */
  declare hideWhenClipped: boolean;

  /** Longest wait for `detail.waitUntil`; 0 waits for ever. */
  declare pendingTimeout: number;

  declare protected vetoPending: boolean;

  declare protected notice: string;

  declare protected expandedTags: boolean;

  declare protected created: readonly unknown[];

  declare protected draft: unknown[] | undefined;

  declare protected creating: boolean;

  declare protected scrolled: number;

  declare protected hostLabel: string | null;

  declare protected labelledBy: string | null;

  declare protected describedBy: string | null;

  declare protected hostInvalid: string | null;

  declare protected active: number;

  declare protected typedQuery: string;

  declare protected appliedQuery: string;

  declare protected loaded: readonly unknown[] | undefined;

  declare protected pending: boolean;

  declare protected loadFailed: boolean;

  declare protected announcement: string;

  declare protected reveal: boolean;

  declare protected resolved: unknown;

  declare protected formDisabled: boolean;

  /** Sets the option field and interaction properties to their defaults. */
  constructor() {
    super();
    Object.assign(this, {
      optionDescription: 'description',
      optionIcon: 'icon',
      optionBadge: 'badge',
      checkIndicator: false,
      sort: 'none',
      density: 'default',
      selectOn: 'click',
      mobileMode: 'dropdown',
      mobileBreakpoint: 640,
      scrollBehavior: 'reposition',
      outsideIgnore: [],
      returnFocus: true,
      loadOnOpen: 'always',
      hideWhenClipped: false,
      notice: '',
      expandedTags: false,
      created: [],
      draft: undefined,
      creating: false,
      scrolled: 0,
      vetoPending: false,
      pendingTimeout: 0,
      hostLabel: null,
      labelledBy: null,
      describedBy: null,
      hostInvalid: null,
      active: -1,
      typedQuery: '',
      appliedQuery: '',
      loaded: undefined,
      pending: false,
      loadFailed: false,
      announcement: '',
      reveal: false,
      resolved: undefined,
      formDisabled: false,
    });
  }
}
