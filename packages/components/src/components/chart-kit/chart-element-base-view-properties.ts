import { ChartElementBaseDataProperties } from './chart-element-base-data-properties.js';
import { type PropertyDeclarations } from 'lit';
import type { WarChartMessages, WarChartTheme, WarChartWritingMode } from './chart-types.js';
import { text } from './chart-element-data.js';
import { print } from './chart-element-export.js';
import { key } from './chart-element-interaction.js';

/** Propiedades reactivas de leyenda, animación, interacción, temas y exportación de `WarChartElement`. */
export abstract class ChartElementBaseViewProperties extends ChartElementBaseDataProperties {
  static override properties: PropertyDeclarations = {
    frame: { type: Number },
    frameDuration: { type: Number, attribute: 'frame-duration' },
    compareData: { attribute: false },
    unit: { type: String },
    valueFormat: { attribute: false },
    formatter: { attribute: false },
    locale: { type: String },
    messages: { attribute: false },
    theme: { type: String, reflect: true },
    density: { type: String, reflect: true },
    noAnimation: { type: Boolean, attribute: 'no-animation' },
    duration: { type: Number },
    stagger: { type: Number },
    patterns: { type: Boolean },
    gradient: { type: Boolean },
    exportName: { type: String, attribute: 'export-name' },
    writingMode: { type: String, attribute: 'writing-mode', reflect: true },
    lineHeight: { type: Number, attribute: 'line-height' },
    lazy: { type: Boolean },
    featureState: { state: true },
    measured: { state: true },
    tip: { state: true },
    active: { state: true },
    focusKey: { state: true },
    drillPath: { state: true },
    tableOpen: { state: true },
    announcement: { state: true },
    playing: { state: true },
    sourceData: { state: true },
    sourceState: { state: true },
    progress: { state: true },
    failure: { state: true },
  };

  declare frame: number;

  declare frameDuration: number;

  /** Records of an earlier period, matched by label. */
  declare compareData: unknown[] | undefined;

  declare unit: string;

  declare valueFormat: Intl.NumberFormatOptions | undefined;

  declare formatter: ((value: number) => string) | undefined;

  declare locale: string;

  declare messages: Partial<WarChartMessages> | undefined;

  declare theme: WarChartTheme | '';

  declare density: 'compact' | 'normal' | 'comfortable' | '';

  declare noAnimation: boolean;

  declare duration: number;

  declare stagger: number;

  declare patterns: boolean;

  declare gradient: boolean;

  declare exportName: string;

  /** Writing mode of the labels and legend; horizontal when empty. */
  declare writingMode: WarChartWritingMode;

  /** Line height of the text, as a multiplier. */
  declare lineHeight: number | undefined;

  /** Loads rarely used features (export, print) on first use; false loads them at once. */
  declare lazy: boolean;

  declare private featureState: '' | 'loading' | 'error';

  declare private measured: number;

  declare private tip: {
    key: string;
    x: number;
    y: number;
    pinned: boolean;
  } | null;

  declare protected active: string;

  declare private focusKey: string;

  declare protected drillPath: string[];

  declare private tableOpen: boolean;

  declare private announcement: string;

  declare private playing: boolean;

  declare private sourceData: unknown[] | undefined;

  declare private sourceState: '' | 'loading' | 'error';

  declare private progress: number;

  declare private failure: string;

  constructor() {
    super();
    this.frame = 0;
    this.frameDuration = 1200;
    this.unit = '';
    this.locale = '';
    this.theme = '';
    this.density = '';
    this.noAnimation = false;
    this.duration = 400;
    this.stagger = 0;
    this.patterns = false;
    this.gradient = false;
    this.exportName = '{title}-{date}';
    this.writingMode = '';
    this.lazy = true;
    this.featureState = '';
    this.measured = 0;
    this.tip = null;
    this.active = '';
    this.focusKey = '';
    this.drillPath = [];
    this.tableOpen = false;
    this.announcement = '';
    this.playing = false;
    this.sourceState = '';
    this.progress = 1;
    this.failure = '';
  }
}
