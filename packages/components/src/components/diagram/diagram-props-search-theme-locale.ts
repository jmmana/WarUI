import type { DiagramTableOptions } from './diagram-types.js';
import type { DiagramAnimationConfig } from '@warlockcode/warui-core/diagram/animation';
import type { DiagramMessages,DiagramTextDirectionOption } from '@warlockcode/warui-core/diagram/i18n';
import { type DiagramPoint } from '@warlockcode/warui-core/diagram/model';
import { type DiagramThemeName } from '@warlockcode/warui-core/diagram/theme';
import type { PropertyDeclarations } from 'lit';
import { defaultTrueConverter } from '../../base/converters.js';
import { DiagramPropsGridMotionConnectors } from './diagram-props-grid-motion-connectors.js';
import { DiagramExtras } from './war-diagram-extras.js';

export class DiagramPropsSearchThemeLocale extends DiagramPropsGridMotionConnectors {
  static override properties: PropertyDeclarations = {
    relationshipRouting: { attribute: 'relationship-routing' },
    allowSelfReference: { type: Boolean, attribute: 'allow-self-reference' },
    connectorEditing: { type: Boolean, attribute: 'connector-editing' },
    resetPathButton: { converter: defaultTrueConverter, attribute: 'reset-path-button' },
    tableOptions: { attribute: false },
    connectPreview: { state: true },
    motion: {
      converter: {
        fromAttribute: (value: string | null) =>
          value !== 'false' && value !== 'off' && value !== '0',
      },
    },
    animatedEdges: { type: Boolean, attribute: 'animated-edges' },
    effect: { state: true },
    animationEnabled: { state: true },
    searchEnabled: { type: Boolean, attribute: 'search' },
    searchCaseSensitive: { type: Boolean, attribute: 'search-case-sensitive' },
    searchWholeWord: { type: Boolean, attribute: 'search-whole-word' },
    searchIncludeEdges: { type: Boolean, attribute: 'search-include-edges' },
    searchDimNonMatches: { type: Boolean, attribute: 'search-dim' },
    searchDimOpacity: { type: Number, attribute: 'search-dim-opacity' },
    searchWrapAround: { type: Boolean, attribute: 'search-wrap' },
    searchAutoFocusMatch: { type: Boolean, attribute: 'search-auto-focus' },
    findOpen: { state: true },
    findQuery: { state: true },
    findIds: { state: true },
    findIndex: { state: true },
    theme: { attribute: 'theme', reflect: true },
    themeTransition: { type: Boolean, attribute: 'theme-transition' },
    animation: { attribute: false },
    locale: { reflect: false },
    messages: { attribute: false },
    fallbackLocales: { attribute: false },
    showMessageKeys: { type: Boolean, attribute: 'show-message-keys' },
    textDirection: { attribute: 'text-direction' },
    a11yEnabled: { type: Boolean, attribute: 'a11y' },
    a11yEntryNode: { attribute: 'a11y-entry-node' },
    a11yRememberLastFocus: {
      attribute: 'a11y-remember-last-focus',
      converter: {
        fromAttribute: (v: string | null) => v !== 'false' && v !== 'off',
      },
    },
  };

  declare motion: boolean;

  declare animatedEdges: boolean;

  declare private effect:
    { id: string; a: DiagramPoint; b: DiagramPoint } | undefined;

  private effectTimer: ReturnType<typeof setTimeout> | undefined;

  declare relationshipRouting: 'orthogonal' | 'curved' | 'straight';

  declare allowSelfReference: boolean;

  /**
   * Lets the user drag connectors into waypoints, applies the `side` of each
   * end and keeps labels clear of nodes.
   */
  declare connectorEditing: boolean;

  /**
   * Whether a selected connector with waypoints shows the "Reset path" button.
   * The R key resets the path either way.
   */
  declare resetPathButton: boolean;

  /**
   * ER table extras: `collapsedColumns` shows that many columns of longer
   * tables; `colors` sets header colours by table id and `autoColors` fills
   * the rest; `notes` marks `table` or `table/column` ids; `flowLegend` adds
   * a legend (or its text) for `animatedEdges`.
   */
  declare tableOptions: DiagramTableOptions | undefined;

  declare private connectPreview:
    { from: DiagramPoint; to: DiagramPoint; valid: boolean } | undefined;

  declare private animationEnabled: boolean;

  /** Turns on the find bar (Ctrl/Cmd+F while the diagram has focus). */
  declare searchEnabled: boolean;

  declare searchCaseSensitive: boolean;

  declare searchWholeWord: boolean;

  declare searchIncludeEdges: boolean;

  declare searchDimNonMatches: boolean;

  declare searchDimOpacity: number;

  declare searchWrapAround: boolean;

  declare searchAutoFocusMatch: boolean;

  declare private findOpen: boolean;

  declare private findQuery: string;

  declare private findIds: string[];

  declare private findIndex: number;

  /** `light`, `dark`, or `auto` to follow the page's tokens. */
  declare theme: DiagramThemeName;

  /** Cross-fades colours when the theme changes. */
  declare themeTransition: boolean;

  /** Animation settings (A22): enabled, duration, easing, per-category overrides. */
  declare animation: DiagramAnimationConfig;

  /** BCP 47 locale of the chrome strings (A24); empty follows `lang`. */
  declare locale: string;

  /** Message overrides by key; see DEFAULT_DIAGRAM_MESSAGES. */
  declare messages: DiagramMessages;

  declare fallbackLocales: readonly string[];

  declare showMessageKeys: boolean;

  declare textDirection: DiagramTextDirectionOption;

  /** Animation, localisation and direction services. */
  readonly extras = new DiagramExtras(this);

  /** Turns on the single tab stop, roving focus and arrow-key navigation. */
  declare a11yEnabled: boolean;

  /** `first`, `last-focused` or the id of the node that receives Tab focus. */
  declare a11yEntryNode: string;

  declare a11yRememberLastFocus: boolean;

  constructor() {
    super();
    this.motion = true;
    this.animatedEdges = false;
    this.relationshipRouting = 'orthogonal';
    this.allowSelfReference = false;
    this.connectorEditing = false;
    this.resetPathButton = true;
    this.animationEnabled = false;
    this.searchEnabled = false;
    this.searchCaseSensitive = false;
    this.searchWholeWord = false;
    this.searchIncludeEdges = false;
    this.searchDimNonMatches = true;
    this.searchDimOpacity = 0.25;
    this.searchWrapAround = true;
    this.searchAutoFocusMatch = true;
    this.findOpen = false;
    this.findQuery = '';
    this.findIds = [];
    this.findIndex = -1;
    this.theme = 'auto';
    this.themeTransition = false;
    this.animation = {};
    this.locale = '';
    this.messages = {};
    this.fallbackLocales = [];
    this.showMessageKeys = false;
    this.textDirection = 'auto';
    this.a11yEnabled = false;
    this.a11yEntryNode = 'first';
    this.a11yRememberLastFocus = true;
  }
}
