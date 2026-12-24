/** Puts every part of the line chart in place, for `line-chart/full`. */
import * as area from '../features/area.js';
import * as axis from './value-axis.js';
import * as canvas from './canvas-markers.js';
import * as curves from '../line-chart-curves.js';
import * as data from '../line-chart-data.js';
import * as interaction from './hover.js';
import * as marks from '../line-chart-marker-options.js';
import * as morph from './curve-morph.js';
import * as source from './source-load.js';
import * as stroke from './rich-stroke.js';
import * as style from './line-style.js';
import * as time from './time-axis.js';
import * as vertical from './vertical.js';
import { lineParts } from '../line-chart-parts.js';

Object.assign(lineParts, {
  area,
  axis,
  canvas,
  curves,
  data,
  interaction,
  marks,
  morph,
  source,
  stroke,
  style,
  time,
  vertical,
});
