import type { WarColorPickerColor } from './color.js';

export type WarColorPickerChannelModel = 'rgb' | 'hsl' | 'hsv';

export type WarColorPickerCommitOn = 'enter' | 'blur' | 'enter+blur';

export type WarColorPickerAlphaFormat = 'percent' | 'decimal';


export interface Channel {
  key: string;
  short: string;
  long: string;
  max: number;
}

export type WarColorPickerInvalidBehavior = 'revert' | 'keep';

export const MODELS: Record<WarColorPickerChannelModel, Channel[]> = {
  rgb: [
    { key: 'r', short: 'R', long: 'Red', max: 255 },
    { key: 'g', short: 'G', long: 'Green', max: 255 },
    { key: 'b', short: 'B', long: 'Blue', max: 255 },
  ],
  hsl: [
    { key: 'h', short: 'H', long: 'Hue', max: 360 },
    { key: 's', short: 'S', long: 'Saturation', max: 100 },
    { key: 'l', short: 'L', long: 'Lightness', max: 100 },
  ],
  hsv: [
    { key: 'h', short: 'H', long: 'Hue', max: 360 },
    { key: 's', short: 'S', long: 'Saturation', max: 100 },
    { key: 'v', short: 'V', long: 'Value', max: 100 },
  ],
};

export const CSS = `.fields{display:flex;/* direction is inherited from the host, so dir=rtl mirrors the order */flex-wrap:wrap;gap:6px;align-items:end}
.fields label{display:grid;gap:2px;font-size:12px}
.fields .scrub{cursor:ew-resize;touch-action:none;user-select:none}
.fields .cell{display:grid;gap:2px}
.fields .err{color:var(--war-color-danger,currentColor);font-size:12px}
.fields input{width:5em;box-sizing:border-box}
.fields input[aria-invalid=true]{outline:2px solid var(--war-color-danger,currentColor)}`;


/** Channel values of the colour in a model (HSV is the internal model). */
export function channelValues(
  color: Required<WarColorPickerColor>,
  model: WarColorPickerChannelModel,
): Record<string, number> {
  const { h, s, v } = color;
  if (model === 'hsv') return { h, s, v };
  if (model === 'hsl') {
    const sv = s / 100,
      vv = v / 100,
      l = vv * (1 - sv / 2);
    const sl = l === 0 || l === 1 ? 0 : (vv - l) / Math.min(l, 1 - l);
    return { h, s: sl * 100, l: l * 100 };
  }
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return (
      255 * (v / 100) * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1)))
    );
  };
  return { r: f(5), g: f(3), b: f(1) };
}

/** Colour from channel values of a model; hue is kept when saturation is zero. */
export function colorFromChannels(
  values: Record<string, number>,
  model: WarColorPickerChannelModel,
  hue: number,
  a: number,
): WarColorPickerColor {
  if (model === 'hsv') return { h: values.h!, s: values.s!, v: values.v!, a };
  if (model === 'hsl') {
    const l = values.l! / 100,
      s = values.s! / 100,
      v = l + s * Math.min(l, 1 - l);
    return {
      h: values.h!,
      s: v === 0 ? 0 : 2 * (1 - l / v) * 100,
      v: v * 100,
      a,
    };
  }
  const [r, g, b] = [values.r!, values.g!, values.b!].map((n) => n / 255) as [
    number,
    number,
    number,
  ];
  const max = Math.max(r, g, b),
    d = max - Math.min(r, g, b);
  const h =
    d === 0
      ? hue
      : 60 *
        (max === r
          ? ((g - b) / d + 6) % 6
          : max === g
            ? (b - r) / d + 2
            : (r - g) / d + 4);
  return { h, s: max === 0 ? 0 : (d / max) * 100, v: max * 100, a };
}
