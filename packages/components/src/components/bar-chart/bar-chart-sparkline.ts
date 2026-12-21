/** Lazy part of `war-bar-chart`: word-sized bars without axes. */
import { nothing, svg } from 'lit';

export interface WarBarChartSparkline {
  /** `winloss` draws every value with the same height. */
  mode?: 'bar' | 'winloss';
  highlight?: {
    min?: boolean;
    max?: boolean;
    first?: boolean;
    last?: boolean;
  };
  negativeColor?: string;
  /** Shades a normal range behind the bars. */
  band?: [number, number];
  gap?: number;
  /** Fixed value range, to compare several sparklines. */
  domain?: [number, number];
  zero?: 'flat' | 'gap';
}

/** Creates the function that names the highlight class of a bar. */
function createKindResolver(
  values: (number | null)[],
  options: WarBarChartSparkline,
  found: number[],
): (v: number, i: number) => string {
  const wants = options.highlight ?? {};
  const winloss = options.mode === 'winloss';
  const min = Math.min(...found);
  const max = Math.max(...found);
  return (v, i) =>
    wants.max && v === max
      ? 'max'
      : wants.min && v === min
        ? 'min'
        : wants.last && i === values.length - 1
          ? 'last'
          : wants.first && i === 0
            ? 'first'
            : v < 0
              ? 'negative'
              : v === 0 && winloss
                ? 'draw'
                : '';
}

/** Describes the sparkline values for the accessible label. */
function describeSparkline(found: number[], winloss: boolean): string {
  if (winloss)
    return `${found.filter((v) => v > 0).length} wins, ${found.filter((v) => v < 0).length} losses, ${found.filter((v) => v === 0).length} draws`;
  return `${found.length} values, from ${Math.min(...found)} to ${Math.max(...found)}, last ${found.at(-1)}`;
}

export function renderSparkline(
  values: (number | null)[],
  options: WarBarChartSparkline,
  width: number,
  height: number,
  label: string,
) {
  const found = values.filter((v): v is number => v !== null);
  const winloss = options.mode === 'winloss';
  const [low, high] = winloss
    ? [-1, 1]
    : (options.domain ?? [Math.min(0, ...found), Math.max(0, ...found)]);
  const y = (v: number) => height - ((v - low) / (high - low || 1)) * height;
  const step = width / Math.max(1, values.length);
  const gap = options.gap ?? 1;
  const base = y(Math.max(low, Math.min(high, 0)));
  const min = Math.min(...found);
  const max = Math.max(...found);
  const kind = createKindResolver(values, options, found);
  const summary = describeSparkline(found, winloss);
  return svg`<svg class="sparkline" part="svg" role="img" width=${width} height=${height}
    aria-label="${label}: ${summary}">
    ${
      options.band
        ? svg`<rect class="spark-band" x="0" width=${width} y=${y(options.band[1])}
            height=${y(options.band[0]) - y(options.band[1])}></rect>`
        : nothing
    }
    ${values.map((value, i) => {
      if (value === null) return nothing;
      const drawn = winloss ? Math.sign(value) : value;
      const flat = drawn === 0;
      if (flat && options.zero === 'gap') return nothing;
      const end = y(Math.max(low, Math.min(high, drawn)));
      const name = kind(value, i);
      return svg`<rect class="bar spark ${name}" part="bar" x=${i * step + gap / 2}
        width=${Math.max(1, step - gap)}
        y=${flat ? base - 1 : Math.min(base, end)}
        height=${flat ? 2 : Math.max(1, Math.abs(base - end))}
        style=${value < 0 && options.negativeColor ? `fill:${options.negativeColor}` : ''}></rect>`;
    })}
  </svg>`;
}
