import type { PropertyDeclarations } from 'lit';
import { type WarBreadcrumbNode } from './breadcrumb-path.js';
import { type WarBreadcrumbItem, type WarBreadcrumbTemplateResult } from './breadcrumb-types.js';
import { BreadcrumbPerformancePropertiesBase } from './breadcrumb-base-performance-properties.js';

/** Declares the labels, tooltip, theme, locale, messages, server rendering and menu virtualization properties of the breadcrumb. */
export class BreadcrumbThemePropertiesBase extends BreadcrumbPerformancePropertiesBase {
  static override properties: PropertyDeclarations = {
    segmentLabels: { type: Object, attribute: 'segment-labels' },
    labelFormatter: { attribute: false },
    tree: { type: Array },
    currentId: { type: String, attribute: 'current-id' },
    idField: { type: String, attribute: 'id-field' },
    parentField: { type: String, attribute: 'parent-field' },
    tooltipDelay: { type: Number, attribute: 'tooltip-delay' },
    itemTemplate: { attribute: false },
    labelResolver: { attribute: false },
    placeholder: { type: String },
    tokens: { type: Object },
    theme: { type: String, reflect: true },
    themeTransition: { type: Boolean, attribute: 'theme-transition' },
    underline: { type: String, reflect: true },
    brandColor: { type: String, attribute: 'brand-color' },
    inheritFont: { type: Boolean, attribute: 'inherit-font', reflect: true },
    mirrorSeparators: {
      attribute: 'mirror-separators',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: boolean) => (value ? 'true' : 'false'),
      },
    },
    keyDirection: { type: String, attribute: 'key-direction' },
    messages: { attribute: false },
    labels: { attribute: false },
    locale: { type: String },
    fallbackLocales: { type: Array, attribute: 'fallback-locales' },
    labelDir: { type: String, attribute: 'label-dir' },
    autoDetectDir: { type: Boolean, attribute: 'auto-detect-dir' },
    decodeSegments: { type: Boolean, attribute: 'decode-segments' },
    titleCase: { type: Boolean, attribute: 'title-case' },
    collation: { type: String },
    numericSort: { type: Boolean, attribute: 'numeric-sort' },
    numberingSystem: { type: String, attribute: 'numbering-system' },
    messageFormat: { type: String, attribute: 'message-format' },
    localeSeparators: { attribute: false },
    labelWrap: { type: String, attribute: 'label-wrap', reflect: true },
    localeRoutes: { attribute: false },
    routerAdapter: { attribute: false },
    routes: { attribute: false },
    eventMap: { attribute: false },
    ssr: { type: Boolean },
    staticFallback: { type: Boolean, attribute: 'static-fallback' },
    defaultExpanded: { type: Boolean, attribute: 'default-expanded' },
    controlled: { type: Boolean },
    onChange: { attribute: false },
    resizeDebounce: { type: Number, attribute: 'resize-debounce' },
    virtualizeMenu: { type: Boolean, attribute: 'virtualize-menu' },
    menuItemHeight: { type: Number, attribute: 'menu-item-height' },
  };

  declare segmentLabels: Readonly<Record<string, string>>;

  declare labelFormatter:
    ((segment: string, index: number) => string) | undefined;

  declare tree: readonly WarBreadcrumbNode[];

  declare currentId: string | number | undefined;

  declare idField: string;

  declare parentField: string;

  declare tooltipDelay: number;

  declare itemTemplate:
    | ((
        item: WarBreadcrumbItem,
        index: number,
        state: { current: boolean; disabled: boolean },
      ) => string | WarBreadcrumbTemplateResult | Node)
    | undefined;

  declare labelResolver: ((id: string) => Promise<string>) | undefined;

  declare placeholder: string;

  declare tokens: Readonly<Record<string, string>>;

  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';

  declare themeTransition: boolean;

  declare underline: 'auto' | 'always' | 'hover' | 'none';

  declare brandColor: string;

  declare inheritFont: boolean;

  declare mirrorSeparators: boolean;

  declare keyDirection: 'logical' | 'physical';

  declare messages: Readonly<Record<string, string>> | undefined;

  declare labels:
    Readonly<Record<string, Readonly<Record<string, string>>>> | undefined;

  declare locale: string;

  declare fallbackLocales: readonly string[];

  declare labelDir: 'auto' | 'ltr' | 'rtl';

  declare autoDetectDir: boolean;

  declare decodeSegments: boolean;

  declare titleCase: boolean;

  declare collation: string;

  declare numericSort: boolean;

  declare numberingSystem: string;

  declare messageFormat: 'simple' | 'icu';

  declare localeSeparators: Readonly<Record<string, string>> | undefined;

  declare labelWrap: 'truncate' | 'wrap';

  declare localeRoutes:
    Readonly<Record<string, readonly WarBreadcrumbItem[] | string>> | undefined;

  declare routerAdapter:
    | {
        currentPath: () => string;
        navigate?: (href: string) => void;
        routes?: readonly { path: string; label: string }[];
      }
    | undefined;

  declare routes: readonly { path: string; label: string }[] | undefined;

  declare eventMap: Readonly<Record<string, string>> | undefined;

  declare ssr: boolean;

  declare staticFallback: boolean;

  declare defaultExpanded: boolean;

  declare controlled: boolean;

  declare onChange: ((expanded: boolean) => void) | undefined;

  declare resizeDebounce: number;

  declare virtualizeMenu: boolean;

  declare menuItemHeight: number;

  constructor() {
    super();
    this.segmentLabels = {};
    this.tree = [];
    this.idField = 'id';
    this.parentField = 'parentId';
    this.tooltipDelay = 400;
    this.placeholder = '…';
    this.tokens = {};
    this.theme = 'auto';
    this.themeTransition = false;
    this.underline = 'auto';
    this.brandColor = '';
    this.inheritFont = false;
    this.mirrorSeparators = true;
    this.keyDirection = 'logical';
    this.locale = '';
    this.fallbackLocales = [];
    this.labelDir = 'auto';
    this.autoDetectDir = false;
    this.decodeSegments = false;
    this.titleCase = false;
    this.collation = '';
    this.numericSort = false;
    this.numberingSystem = '';
    this.messageFormat = 'simple';
    this.labelWrap = 'truncate';
    this.ssr = false;
    this.staticFallback = false;
    this.defaultExpanded = false;
    this.controlled = false;
    this.resizeDebounce = 0;
    this.virtualizeMenu = false;
    this.menuItemHeight = 32;
  }
}
