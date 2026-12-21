import type { PropertyDeclarations } from 'lit';
import { type WarBreadcrumbItem } from './breadcrumb-types.js';
import { BreadcrumbThemePropertiesBase } from './breadcrumb-base-theme-properties.js';

/** Declares the paths, hooks, access, storage, focus, motion and url properties of the breadcrumb. */
export class BreadcrumbDataPropertiesBase extends BreadcrumbThemePropertiesBase {
  static override properties: PropertyDeclarations = {
    titleSeparator: { type: String, attribute: 'title-separator' },
    trailType: { type: String, attribute: 'trail-type', reflect: true },
    historyLimit: { type: Number, attribute: 'history-limit' },
    paths: { attribute: false },
    pathStrategy: { type: String, attribute: 'path-strategy' },
    canonical: { type: String },
    entryPath: { type: String, attribute: 'entry-path' },
    mode: { type: String, reflect: true },
    rootStyle: { type: String, attribute: 'root-style' },
    allowJump: { type: Boolean, attribute: 'allow-jump' },
    linkGroup: { type: String, attribute: 'link-group' },
    syncSelection: { type: Boolean, attribute: 'sync-selection' },
    hooks: { attribute: false },
    interaction: { type: Boolean },
    transition: { type: String, reflect: true },
    transitionDuration: { type: Number, attribute: 'transition-duration' },
    adapter: { attribute: 'adapter' },
    data: { attribute: false },
    canAccess: { attribute: false },
    deniedPolicy: { type: String, attribute: 'denied-policy' },
    persistKey: { type: String, attribute: 'persist-key' },
    storage: { type: String },
    label: { type: String },
    labelledBy: { type: String, attribute: 'labelled-by' },
    landmark: { type: String },
    listSemantics: { type: String, attribute: 'list-semantics' },
    reportSetSize: { type: Boolean, attribute: 'report-set-size' },
    currentValue: { type: String, attribute: 'current-value' },
    keyboard: { type: String },
    ellipsisLabel: { type: String, attribute: 'ellipsis-label' },
    focusOnExpand: { type: String, attribute: 'focus-on-expand' },
    focusOnCollapse: { type: String, attribute: 'focus-on-collapse' },
    announce: { type: Boolean },
    announceLevel: { type: String, attribute: 'announce-level' },
    decorative: {
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: boolean) => (value ? 'true' : 'false'),
      },
    },
    typeAhead: { type: Boolean, attribute: 'type-ahead' },
    focusRing: { type: String, attribute: 'focus-ring', reflect: true },
    contrastMode: { type: String, attribute: 'contrast-mode', reflect: true },
    forcedColors: { type: Boolean, attribute: 'forced-colors', reflect: true },
    motion: { type: String, reflect: true },
    respectReducedMotion: {
      reflect: true,
      attribute: 'respect-reduced-motion',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: boolean) => (value ? 'true' : 'false'),
      },
    },
    announcement: { state: true },
    fromUrl: { type: String, attribute: 'from-url' },
  };

  declare titleSeparator: string;

  declare trailType: 'location' | 'history' | 'attribute';

  declare historyLimit: number;

  declare paths:
    Readonly<Record<string, readonly WarBreadcrumbItem[]>> | undefined;

  declare pathStrategy: 'arrival' | 'canonical';

  declare canonical: string;

  declare entryPath: string;

  declare mode: 'trail' | 'filesystem' | 'steps';

  declare rootStyle: 'posix' | 'windows' | 'url';

  declare allowJump: boolean;

  declare linkGroup: string;

  declare syncSelection: boolean;

  /** Callbacks by event name, such as `breadcrumb-navigate`. */
  declare hooks:
    Readonly<Record<string, (detail: unknown) => void>> | undefined;

  /** Also reports every event as `war-breadcrumb-interaction`. */
  declare interaction: boolean;

  declare transition: 'none' | 'fade' | 'slide' | 'scale';

  declare transitionDuration: number;

  declare adapter:
    string | ((data: unknown) => WarBreadcrumbItem[]) | undefined;

  declare data: unknown;

  declare canAccess:
    ((permission: string, item: WarBreadcrumbItem) => boolean) | undefined;

  declare deniedPolicy: 'hide' | 'dim' | 'text';

  declare persistKey: string;

  declare storage: 'local' | 'session' | 'memory';

  /** Accessible name of the landmark; the default is the translated "Breadcrumb". */
  declare label: string;

  /** Id of an element that names the landmark; wins over `label`. */
  declare labelledBy: string;

  declare landmark: 'navigation' | 'region';

  declare listSemantics: 'list' | 'none';

  /** Reports the full length to assistive technology even when steps collapse. */
  declare reportSetSize: boolean;

  /** Value of `aria-current` on the current step. */
  declare currentValue: 'page' | 'location' | 'step' | 'true';

  declare keyboard: 'tab' | 'roving';

  declare ellipsisLabel: string;

  declare focusOnExpand: 'first-hidden' | 'current' | 'none';

  declare focusOnCollapse: 'ellipsis' | 'none';

  declare announce: boolean;

  declare announceLevel: 'brief' | 'detailed';

  declare decorative: boolean;

  declare typeAhead: boolean;

  declare focusRing: 'default' | 'strong';

  declare contrastMode: 'auto' | 'more';

  declare forcedColors: boolean;

  declare motion: 'auto' | 'reduced';

  declare respectReducedMotion: boolean;

  declare private announcement: string;

  declare fromUrl: string | undefined;

  constructor() {
    super();
    this.titleSeparator = ' | ';
    this.trailType = 'location';
    this.historyLimit = 6;
    this.pathStrategy = 'arrival';
    this.canonical = '';
    this.entryPath = '';
    this.mode = 'trail';
    this.rootStyle = 'posix';
    this.allowJump = true;
    this.linkGroup = '';
    this.syncSelection = false;
    this.interaction = false;
    this.transition = 'none';
    this.transitionDuration = 200;
    this.deniedPolicy = 'hide';
    this.persistKey = '';
    this.storage = 'memory';
    this.label = '';
    this.labelledBy = '';
    this.landmark = 'navigation';
    this.listSemantics = 'list';
    this.reportSetSize = false;
    this.currentValue = 'page';
    this.keyboard = 'tab';
    this.ellipsisLabel = '';
    this.focusOnExpand = 'first-hidden';
    this.focusOnCollapse = 'ellipsis';
    this.announce = false;
    this.announceLevel = 'brief';
    this.decorative = true;
    this.typeAhead = false;
    this.focusRing = 'default';
    this.contrastMode = 'auto';
    this.forcedColors = false;
    this.motion = 'auto';
    this.respectReducedMotion = true;
    this.announcement = '';
  }
}
