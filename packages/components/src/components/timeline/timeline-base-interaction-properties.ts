import { defaultTrue } from './timeline-constants.js';
import { type WarTimelineAction, type WarTimelineLink, type WarTimelineEvent } from './timeline-core.js';
import { type WarTimelineBand, type WarTimelineReminder, type WarTimelineAdapter } from './timeline-types.js';
import { type PropertyDeclarations } from 'lit';
import { TimelineDataPropertiesBase } from './timeline-base-data-properties.js';

/** Declares the range, selection, editing and analysis properties of the timeline. */
export class TimelineInteractionPropertiesBase extends TimelineDataPropertiesBase {
  static override properties: PropertyDeclarations = {
    animation: { type: Boolean },
    motion: { type: String, reflect: true },
    value: { type: String },
    selection: { type: Array },
    selectable: { converter: defaultTrue },
    multiSelect: { type: Boolean, attribute: 'multi-select' },
    tooltip: { type: Boolean },
    detail: { type: String },
    detailsPanel: { type: Boolean, attribute: 'details-panel' },
    draggable: { type: Boolean },
    snap: { type: String },
    resizable: { type: Boolean },
    minDuration: { type: Number, attribute: 'min-duration' },
    creatable: { type: Boolean },
    editable: { type: Boolean },
    deletable: { type: Boolean },
    historyLimit: { type: Number, attribute: 'history-limit' },
    contextMenu: { type: Boolean, attribute: 'context-menu' },
    menuActions: { type: Array, attribute: 'menu-actions' },
    commentable: { type: Boolean },
    author: { type: String },
    links: { type: Array },
    criticalPath: { type: Boolean, attribute: 'critical-path' },
    conflicts: { type: Boolean },
    filter: { attribute: false },
    highlight: { attribute: false },
    search: { type: String },
    cluster: { type: Number },
    showStats: { type: Boolean, attribute: 'show-stats' },
    compare: { type: Array },
    compareLabel: { type: String, attribute: 'compare-label' },
    bands: { type: Array },
    pattern: { type: String, reflect: true },
    dataTable: { type: Boolean, attribute: 'data-table' },
    textAlternative: { type: Boolean, attribute: 'text-alternative' },
    printPreview: { type: Boolean, attribute: 'print-preview', reflect: true },
    embedded: { type: Boolean, reflect: true },
    reminders: { type: Array },
    adapter: { attribute: false },
    label: { type: String },
    announceChanges: { type: Boolean, attribute: 'announce-changes' },
    announceLevel: { type: String, attribute: 'announce-level' },
    forcedColors: { type: Boolean, attribute: 'forced-colors', reflect: true },
    touchTargets: { type: Boolean, attribute: 'touch-targets' },
    size: { type: String, reflect: true },
    density: { type: String },
    theme: { type: String, reflect: true },
    brand: { type: String },
    palette: { type: Array },
    colorScale: { attribute: false },
    locale: { type: String },
  };

  declare animation: boolean;

  declare motion: 'auto' | 'reduce' | 'full';

  declare value: string;

  declare selection: string[] | undefined;

  declare selectable: boolean;

  declare multiSelect: boolean;

  declare tooltip: boolean;

  declare detail: 'none' | 'tooltip' | 'popover';

  declare detailsPanel: boolean;

  declare draggable: boolean;

  declare snap: 'hour' | 'day' | 'week';

  declare resizable: boolean;

  declare minDuration: number;

  declare creatable: boolean;

  declare editable: boolean;

  declare deletable: boolean;

  declare historyLimit: number;

  declare contextMenu: boolean;

  declare menuActions: WarTimelineAction[] | undefined;

  declare commentable: boolean;

  declare author: string;

  declare links: WarTimelineLink[] | undefined;

  declare criticalPath: boolean;

  declare conflicts: boolean;

  declare filter: ((event: WarTimelineEvent) => boolean) | undefined;

  declare highlight: ((event: WarTimelineEvent) => boolean) | undefined;

  declare search: string;

  declare cluster: number;

  declare showStats: boolean;

  declare compare: WarTimelineEvent[] | undefined;

  declare compareLabel: string;

  declare bands: WarTimelineBand[] | undefined;

  declare pattern: 'timeline' | 'feed';

  declare dataTable: boolean;

  declare textAlternative: boolean;

  declare printPreview: boolean;

  declare embedded: boolean;

  declare reminders: WarTimelineReminder[] | undefined;

  declare adapter: WarTimelineAdapter | undefined;

  declare label: string;

  declare announceChanges: boolean;

  declare announceLevel: 'polite' | 'assertive';

  declare forcedColors: boolean;

  declare touchTargets: boolean;

  declare size: 'sm' | 'md' | 'lg';

  declare density: 'compact' | 'comfortable' | 'spacious' | undefined;

  declare theme: 'auto' | 'system' | 'light' | 'dark' | 'high-contrast';

  declare brand: string;

  declare palette: string[] | undefined;

  declare colorScale:
    ((event: WarTimelineEvent) => string | undefined) | undefined;

  declare locale: string;

  constructor() {
    super();
    this.animation = false;
    this.motion = 'auto';
    this.value = '';
    this.selectable = true;
    this.multiSelect = false;
    this.tooltip = false;
    this.detail = 'none';
    this.detailsPanel = false;
    this.draggable = false;
    this.snap = 'day';
    this.resizable = false;
    this.minDuration = 1;
    this.creatable = false;
    this.editable = false;
    this.deletable = false;
    this.historyLimit = 50;
    this.contextMenu = false;
    this.commentable = false;
    this.author = 'You';
    this.criticalPath = false;
    this.conflicts = false;
    this.search = '';
    this.cluster = 0;
    this.showStats = false;
    this.compareLabel = '';
    this.pattern = 'timeline';
    this.dataTable = false;
    this.textAlternative = false;
    this.printPreview = false;
    this.embedded = false;
    this.label = '';
    this.announceChanges = false;
    this.announceLevel = 'polite';
    this.forcedColors = false;
    this.touchTargets = false;
    this.size = 'md';
    this.theme = 'auto';
    this.brand = '';
    this.locale = '';
  }
}
