import { defaultTrue } from './timeline-constants.js';
import { type WarTimelineEvent, type WarTimelineItem } from './timeline-core.js';
import { type WarTimelineType, type WarTimelineGroup, type WarTimelineOrientation, type WarTimelinePreset, type WarTimelineCommand } from './timeline-types.js';
import { time } from './timeline-data.js';
import { type PropertyDeclarations } from 'lit';
import { TimelineRenderBase } from './timeline-base-render.js';

/** Declares the data, layout and axis properties of the timeline. */
export class TimelineDataPropertiesBase extends TimelineRenderBase {
  static override properties: PropertyDeclarations = {
    events: { type: Array },
    dateField: { type: String, attribute: 'date-field' },
    titleField: { type: String, attribute: 'title-field' },
    types: { type: Array },
    typeStyles: { type: Object, attribute: 'type-styles' },
    showTypes: { type: Boolean, attribute: 'show-types' },
    groups: { type: Array },
    groupBy: { type: String, attribute: 'group-by' },
    dateFormat: { type: Object, attribute: 'date-format' },
    timeZone: { type: String, attribute: 'time-zone' },
    loading: { type: Boolean, reflect: true },
    error: { type: String },
    sortBy: { type: String, attribute: 'sort-by' },
    orientation: { type: String, reflect: true },
    reverse: { type: Boolean },
    align: { type: String, reflect: true },
    spacing: { type: String, reflect: true },
    axis: { converter: defaultTrue },
    tickFormat: { attribute: false },
    marker: { type: String },
    connector: { type: String, reflect: true },
    variant: { type: String },
    responsive: { converter: defaultTrue },
    breakpoint: { type: Number },
    groupHeadings: { type: String, attribute: 'group-headings' },
    showNow: { type: Boolean, attribute: 'show-now' },
    relative: { type: Boolean },
    now: { type: String },
    clock: { attribute: false },
    collapsible: { type: Boolean },
    renderOpposite: { attribute: false },
    template: { attribute: false },
    height: { type: String },
    pan: { type: Boolean },
    zoom: { type: Number },
    minZoom: { type: Number, attribute: 'min-zoom' },
    maxZoom: { type: Number, attribute: 'max-zoom' },
    dayWidth: { type: Number, attribute: 'day-width' },
    minEventSize: { type: Number, attribute: 'min-event-size' },
    overview: { type: Boolean },
    presets: { type: Array },
    toolbar: { type: Boolean },
    rangeSelect: { type: Boolean, attribute: 'range-select' },
    range: { type: Object },
    keymap: { type: Object },
    loadWindow: { attribute: false },
  };

  declare events: WarTimelineEvent[] | undefined;

  declare dateField: string;

  declare titleField: string;

  declare types: string[] | undefined;

  declare typeStyles: Record<string, WarTimelineType> | undefined;

  declare showTypes: boolean;

  declare groups: WarTimelineGroup[] | undefined;

  declare groupBy: string;

  declare dateFormat: 'iso' | 'dmy' | Intl.DateTimeFormatOptions;

  declare timeZone: string;

  declare loading: boolean;

  declare error: string;

  declare sortBy: 'date' | 'title' | 'type';

  declare orientation: WarTimelineOrientation;

  declare reverse: boolean;

  declare align: 'start' | 'end' | 'alternate';

  declare spacing: 'even' | 'proportional';

  declare axis: boolean;

  declare tickFormat: ((time: number) => string) | undefined;

  declare marker: 'dot' | 'square' | 'diamond' | 'ring';

  declare connector: 'solid' | 'dashed' | 'none';

  declare variant: 'cards' | 'compact' | 'minimal';

  declare responsive: boolean;

  declare breakpoint: number;

  declare groupHeadings: 'month' | 'year' | '';

  declare showNow: boolean;

  declare relative: boolean;

  declare now: string | number | undefined;

  declare clock: (() => Date) | undefined;

  declare collapsible: boolean;

  declare renderOpposite: ((event: WarTimelineEvent) => unknown) | undefined;

  declare template:
    ((event: WarTimelineEvent, item: WarTimelineItem) => unknown) | undefined;

  declare height: string | number | undefined;

  declare pan: boolean;

  declare zoom: number;

  declare minZoom: number;

  declare maxZoom: number;

  declare dayWidth: number;

  declare minEventSize: number;

  declare overview: boolean;

  declare presets: WarTimelinePreset[] | undefined;

  declare toolbar: boolean;

  declare rangeSelect: boolean;

  declare range: { start: string; end: string } | undefined;

  declare keymap: Record<string, WarTimelineCommand> | undefined;

  declare loadWindow:
    ((window: { after: string }) => Promise<WarTimelineEvent[]>) | undefined;

  constructor() {
    super();
    this.dateField = 'start';
    this.titleField = 'title';
    this.showTypes = false;
    this.groupBy = '';
    this.dateFormat = 'iso';
    this.timeZone = '';
    this.loading = false;
    this.error = '';
    this.sortBy = 'date';
    this.orientation = 'vertical';
    this.reverse = false;
    this.align = 'start';
    this.spacing = 'even';
    this.axis = true;
    this.marker = 'dot';
    this.connector = 'solid';
    this.variant = 'cards';
    this.responsive = true;
    this.breakpoint = 420;
    this.groupHeadings = '';
    this.showNow = false;
    this.relative = false;
    this.collapsible = false;
    this.pan = false;
    this.zoom = 1;
    this.minZoom = 0.02;
    this.maxZoom = 40;
    this.dayWidth = 8;
    this.minEventSize = 110;
    this.overview = false;
    this.toolbar = false;
    this.rangeSelect = false;
  }
}
