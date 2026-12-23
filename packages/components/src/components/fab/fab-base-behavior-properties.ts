import type { PropertyDeclarations } from 'lit';
import { type WarFabActionHandler, type WarFabPermissionCheck } from './fab-actions-controller.js';
import { type WarFabContext, type WarFabAnnounceLevel, type WarFabTextAlternative, type WarFabMotion, type WarFabTheme, type WarFabDensity } from './fab-types.js';
import { type WarFabMessages } from './fab-messages.js';
import { parseResponsive } from './fab-placement.js';
import { FabLayoutPropertiesBase } from './fab-base-layout-properties.js';

/** Declares the scroll, priority, route, permission, label, theme and sorting properties of the FAB. */
export class FabBehaviorPropertiesBase extends FabLayoutPropertiesBase {
  static override properties: PropertyDeclarations = {
    scrollThreshold: { type: Number, attribute: 'scroll-threshold' },
    scrollTarget: { attribute: 'scroll-target' },
    collapseOnScroll: { type: Boolean, attribute: 'collapse-on-scroll' },
    collapseDelay: { type: Number, attribute: 'collapse-delay' },
    avoid: {},
    group: {},
    priority: { type: Number },
    groupGap: { type: Number, attribute: 'group-gap' },
    showIn: { attribute: 'show-in' },
    route: {},
    responsive: {
      converter: {
        fromAttribute: (value: string | null) =>
          value === null ? undefined : parseResponsive(value),
      },
    },
    movable: { type: Boolean },
    snap: {},
    persistKey: { attribute: 'persist-key' },
    zIndex: { type: Number, attribute: 'z-index' },
    safeArea: {
      attribute: 'safe-area',
      converter: { fromAttribute: (value: string | null) => value !== 'false' },
    },
    printHidden: { attribute: 'print-hidden' },
    opens: {},
    confirm: {},
    undo: { type: Number },
    actionTimeout: { type: Number, attribute: 'action-timeout' },
    actionHandler: { attribute: false },
    shortcut: {},
    longPress: { type: Boolean, attribute: 'long-press' },
    context: { reflect: true },
    contexts: { attribute: false },
    permission: {},
    checkPermission: { attribute: false },
    announceLevel: { attribute: 'announce-level' },
    textAlternative: { attribute: 'text-alternative' },
    accessibleLabel: { attribute: 'aria-label' },
    labelledBy: { attribute: 'aria-labelledby' },
    describedByIds: { attribute: 'aria-describedby' },
    showOnFocus: {
      attribute: 'show-on-focus',
      converter: { fromAttribute: (value: string | null) => value !== 'false' },
    },
    motion: { reflect: true },
    touchTargets: { attribute: 'touch-targets', reflect: true },
    theme: {},
    density: {},
    palette: {},
    fontScale: { type: Number, attribute: 'font-scale' },
    messages: { attribute: false },
    numberFormat: { attribute: false },
    numberingSystem: { attribute: 'numbering-system' },
    currency: {},
    unit: {},
    timestamp: {},
    timeZone: { attribute: 'time-zone' },
    calendar: {},
    sortActions: { type: Boolean, attribute: 'sort-actions' },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
  };

  declare scrollThreshold: number;

  declare scrollTarget: string | undefined;

  declare collapseOnScroll: boolean;

  declare collapseDelay: number;

  declare avoid: string | undefined;

  declare group: string | undefined;

  declare priority: number;

  declare groupGap: number;

  declare showIn: string | readonly string[] | undefined;

  declare route: string | undefined;

  declare responsive: readonly object[] | undefined;

  declare movable: boolean;

  declare snap: 'edge' | 'corner' | 'none';

  declare persistKey: string | undefined;

  declare zIndex: number | undefined;

  declare safeArea: boolean;

  declare printHidden: string | undefined;

  declare opens: string | undefined;

  declare confirm: string | undefined;

  declare undo: number | undefined;

  declare actionTimeout: number | undefined;

  declare actionHandler: WarFabActionHandler | undefined;

  declare shortcut: string | undefined;

  declare longPress: boolean;

  declare context: string | undefined;

  declare contexts: Readonly<Record<string, WarFabContext>> | undefined;

  declare permission: string | undefined;

  declare checkPermission: WarFabPermissionCheck | undefined;

  declare announceLevel: WarFabAnnounceLevel;

  declare textAlternative: WarFabTextAlternative | undefined;

  declare accessibleLabel: string | undefined;

  declare labelledBy: string | undefined;

  declare describedByIds: string | undefined;

  declare showOnFocus: boolean;

  declare motion: WarFabMotion | undefined;

  declare touchTargets: string | undefined;

  declare theme: WarFabTheme | undefined;

  declare density: WarFabDensity | undefined;

  declare palette: string | readonly string[] | undefined;

  declare fontScale: number | undefined;

  declare messages: Partial<WarFabMessages> | undefined;

  declare numberFormat: Intl.NumberFormatOptions | undefined;

  declare numberingSystem: string | undefined;

  declare currency: string | undefined;

  declare unit: string | undefined;

  declare timestamp: string | Date | undefined;

  declare timeZone: string | undefined;

  declare calendar: string | undefined;

  declare sortActions: boolean;

  declare pseudoLocale: boolean;

  constructor() {
    super();
    this.scrollThreshold = 10;
    this.collapseOnScroll = false;
    this.collapseDelay = 300;
    this.priority = 0;
    this.groupGap = 12;
    this.movable = false;
    this.snap = 'edge';
    this.safeArea = true;
    this.longPress = false;
    this.announceLevel = 'polite';
    this.showOnFocus = true;
    this.sortActions = false;
    this.pseudoLocale = false;
  }
}
