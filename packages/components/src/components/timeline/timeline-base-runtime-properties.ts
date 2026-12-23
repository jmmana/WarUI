import { defaultTrue } from './timeline-constants.js';
import { type WarTimelineMessages } from './timeline-messages.js';
import { type PropertyDeclarations } from 'lit';
import { TimelineInteractionPropertiesBase } from './timeline-base-interaction-properties.js';

/** Declares the locale, performance and private state properties of the timeline. */
export class TimelineRuntimePropertiesBase extends TimelineInteractionPropertiesBase {
  static override properties: PropertyDeclarations = {
    numberingSystem: { type: String, attribute: 'numbering-system' },
    calendar: { type: String },
    currency: { type: String },
    unit: { type: String },
    messages: { type: Object },
    isolate: { converter: defaultTrue },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    maxItems: { type: Number, attribute: 'max-items' },
    sampling: { type: String },
    windowing: { type: Boolean },
    itemSize: { type: Number, attribute: 'item-size' },
    renderBudget: { type: Number, attribute: 'render-budget' },
    announcement: { state: true },
    active: { state: true },
    opened: { state: true },
    hovered: { state: true },
    editing: { state: true },
    menu: { state: true },
    preview: { state: true },
    offset: { state: true },
    failure: { state: true },
  };

  declare numberingSystem: string;

  declare calendar: string;

  declare currency: string;

  declare unit: string;

  declare messages: Partial<WarTimelineMessages> | undefined;

  declare isolate: boolean;

  declare pseudoLocale: boolean;

  declare maxItems: number;

  declare sampling: 'head' | 'even';

  declare windowing: boolean;

  declare itemSize: number;

  declare renderBudget: number;

  declare protected announcement: string;

  declare protected active: string;

  declare protected opened: string;

  declare protected hovered: string;

  declare protected editing: string;

  declare protected menu: string;

  declare protected preview:
    { id: string; mode: string; from: number; delta: number } | undefined;

  declare protected offset: number;

  declare protected failure: string;

  constructor() {
    super();
    this.numberingSystem = '';
    this.calendar = '';
    this.currency = '';
    this.unit = '';
    this.isolate = true;
    this.pseudoLocale = false;
    this.maxItems = 0;
    this.sampling = 'head';
    this.windowing = false;
    this.itemSize = 90;
    this.renderBudget = 0;
    this.announcement = '';
    this.active = '';
    this.opened = '';
    this.hovered = '';
    this.editing = '';
    this.menu = '';
    this.preview = undefined;
    this.offset = 0;
    this.failure = '';
  }
}
