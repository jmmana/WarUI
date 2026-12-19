import { ScatterBaseLifecycle } from './scatter-base-lifecycle.js';
import { field } from '../chart-kit/chart-element.js';
import { type WarScatterBreak, type WarScatterScale } from './scatter-math.js';
import type { WarScatterSeries, WarScatterView } from './scatter-types.js';
import { domain, at } from './scatter-analytics.js';

/** Propiedades reactivas de series, campos, escalas, ejes, dominios y formatos de `WarScatterChart`. */
export class ScatterBaseAxisProperties extends ScatterBaseLifecycle {
  static override properties = {
    ...ScatterBaseLifecycle.properties,
    series: { attribute: false },
    xField: { type: String, attribute: 'x-field' },
    yField: { type: String, attribute: 'y-field' },
    sizeField: { type: String, attribute: 'size-field' },
    seriesField: { type: String, attribute: 'series-field' },
    keyField: { type: String, attribute: 'key-field' },
    errorXField: { type: String, attribute: 'error-x-field' },
    errorYField: { type: String, attribute: 'error-y-field' },
    imageField: { type: String, attribute: 'image-field' },
    xType: { type: String, attribute: 'x-type' },
    yType: { type: String, attribute: 'y-type' },
    xDomain: { attribute: false },
    yDomain: { attribute: false },
    view: { attribute: false },
    invertX: { type: Boolean, attribute: 'invert-x' },
    invertY: { type: Boolean, attribute: 'invert-y' },
    axisBreaks: { attribute: false },
    nonce: { type: String },
    writingMode: { type: String, attribute: 'writing-mode' },
    textLineHeight: { type: String, attribute: 'text-line-height' },
    breakLabel: { type: String, attribute: 'break-label' },
    xTitle: { type: String, attribute: 'x-title' },
    yTitle: { type: String, attribute: 'y-title' },
    y2Title: { type: String, attribute: 'y2-title' },
    xFormat: { attribute: false },
    noGrid: { type: Boolean, attribute: 'no-grid' },
  };

  declare series: WarScatterSeries[] | undefined;

  declare xField: string;

  declare yField: string;

  declare sizeField: string;

  declare seriesField: string;

  declare keyField: string;

  declare errorXField: string;

  declare errorYField: string;

  declare imageField: string;

  declare xType: WarScatterScale;

  declare yType: WarScatterScale;

  declare xDomain: [number, number] | undefined;

  declare yDomain: [number, number] | undefined;

  /** Zoomed domain; `undefined` shows everything. */
  declare view: WarScatterView | undefined;

  declare invertX: boolean;

  declare invertY: boolean;

  /** Ranges skipped on an axis; a mark is drawn at each cut. */
  declare axisBreaks: WarScatterBreak[];

  /** Nonce for any style element the page's content policy asks for. */
  declare nonce: string;

  /** Writing mode of the text parts; the plot itself stays horizontal. */
  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';

  /** Line height for tall scripts, any CSS value. */
  declare textLineHeight: string;

  /** Announcement of a cut; `{axis}`, `{from}` and `{to}` are replaced. */
  declare breakLabel: string;

  declare xTitle: string;

  declare yTitle: string;

  declare y2Title: string;

  declare xFormat:
    Intl.NumberFormatOptions | Intl.DateTimeFormatOptions | undefined;

  declare noGrid: boolean;

  constructor() {
    super();
    this.xField = 'x';
    this.yField = 'y';
    this.sizeField = '';
    this.seriesField = '';
    this.keyField = 'label';
    this.errorXField = '';
    this.errorYField = '';
    this.imageField = '';
    this.xType = 'linear';
    this.yType = 'linear';
    this.invertX = false;
    this.invertY = false;
    this.axisBreaks = [];
    this.nonce = '';
    this.writingMode = 'horizontal-tb';
    this.textLineHeight = '';
    this.breakLabel = 'Scale cut on the {axis} axis: {from} to {to} is skipped';
    this.xTitle = '';
    this.yTitle = '';
    this.y2Title = '';
    this.noGrid = false;
  }
}
