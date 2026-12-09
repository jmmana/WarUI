/** Lazy part of `war-bar-chart`: themes, extra palettes, gradients and classes. */
import { palettes as published } from '@warlockcode/warui-themes';
import { svg } from 'lit';
import { renderPattern, type Pattern } from './bar-chart-encoding.js';
import type { BarShape } from './bar-chart-layout.js';
import {
  barChartPalettes,
  barChartThemes,
  getThemeTokens,
} from './bar-chart-theme.js';

export interface WarBarChartAppearance {
  /** `auto` follows the system; or `light`, `dark`, `high-contrast`, a registered name. */
  theme?: string;
  /** Replaces `matchMedia` in `auto`, for demos and tests. */
  preference?: MediaQueryList;
  /** A registered name, `cb-safe`, or a list of CSS colors. */
  palette?: string | string[];
  gradient?: {
    stops: string[];
    direction?: 'along' | 'across';
    /** `chart` shares one gradient over the plot. Default `bar`. */
    units?: 'bar' | 'chart';
  };
  /** A different pattern for every series. */
  autoPatterns?: boolean;
  classNames?: { root?: string; plot?: string; bar?: string };
  barClass?: (datum: unknown, index: number) => string | undefined;
}

export interface LookHost extends HTMLElement {
  appearance: WarBarChartAppearance | undefined;
  requestUpdate(): void;
  emit(name: string, detail: unknown): boolean;
}

const builtIn = ['light', 'dark', 'high-contrast'];
const kinds: Pattern[] = [
  'diagonal',
  'dots',
  'horizontal',
  'vertical',
  'backslash',
  'grid',
];

export class LookController {
  private applied: string[] = [];
  private shown = '';
  private dark = false;
  private media?: MediaQueryList;
  private roots: string[] = [];

  constructor(private host: LookHost) {}

  private get options(): WarBarChartAppearance {
    return this.host.appearance ?? {};
  }

  private readonly follow = () => this.apply();

  /** Applies theme and class names to the host. Safe to call after every render. */
  apply(): void {
    const { theme, preference, classNames } = this.options;
    const media =
      theme === 'auto'
        ? (preference ??
          globalThis.matchMedia?.('(prefers-color-scheme: dark)'))
        : undefined;
    if (media !== this.media) {
      this.media?.removeEventListener('change', this.follow);
      media?.addEventListener('change', this.follow);
      this.media = media;
    }
    const name = media ? (media.matches ? 'dark' : 'light') : theme;
    const custom = name && barChartThemes.has(name);
    const { base, tokens } = custom
      ? getThemeTokens(name)
      : { base: name, tokens: {} };
    const key = JSON.stringify([name, tokens]);
    if (key !== this.shown) {
      const first = !this.shown;
      this.shown = key;
      for (const token of this.applied) this.host.style.removeProperty(token);
      this.applied = Object.keys(tokens);
      for (const [token, value] of Object.entries(tokens))
        this.host.style.setProperty(token, value);
      if (base && builtIn.includes(base)) this.host.dataset.warTheme = base;
      else delete this.host.dataset.warTheme;
      this.host.toggleAttribute('data-themed', Boolean(name));
      this.dark = base === 'dark';
      if (!first || name)
        this.host.emit('theme-change', { theme: name ?? null });
      this.host.requestUpdate();
    }
    const roots = classNames?.root?.split(' ').filter(Boolean) ?? [];
    this.host.classList.remove(...this.roots);
    this.host.classList.add(...roots);
    this.roots = roots;
  }

  /** Color of a series, when the appearance names a palette. */
  color(index: number): string | undefined {
    const { palette } = this.options;
    if (!palette) return undefined;
    let colors: readonly string[] | undefined;
    if (Array.isArray(palette)) colors = palette;
    else if (palette === 'cb-safe') colors = published['okabe-ito'].colors;
    else if (palette === 'cb-safe-dark')
      // Black disappears on a dark surface.
      colors = published['okabe-ito'].colors.slice(0, -1);
    else {
      const entry = barChartPalettes.get(palette);
      colors = this.dark ? (entry?.dark ?? entry?.light) : entry?.light;
    }
    return colors?.[index % colors.length];
  }

  fill(shape: BarShape, uid: string): string | undefined {
    if (this.options.gradient) return `url(#${uid}-grad)`;
    return this.options.autoPatterns
      ? `url(#${uid}-auto${shape.series})`
      : undefined;
  }

  /** Gradient and pattern definitions used by `fill`. */
  defs(
    uid: string,
    series: number,
    color: (index: number) => string,
    horizontal: boolean,
    plot: { x: number; y: number; width: number; height: number },
  ) {
    const { gradient, autoPatterns } = this.options;
    const along = (gradient?.direction ?? 'along') === 'along';
    // "Along" runs from the baseline to the end of the bar.
    const sideways = along === horizontal;
    const chart = gradient?.units === 'chart';
    return svg`<defs>
      ${
        gradient
          ? svg`<linearGradient id="${uid}-grad"
              gradientUnits=${chart ? 'userSpaceOnUse' : 'objectBoundingBox'}
              x1=${chart ? plot.x : 0}
              y1=${chart ? (sideways ? plot.y : plot.y + plot.height) : sideways ? 0 : 1}
              x2=${chart ? (sideways ? plot.x + plot.width : plot.x) : sideways ? 1 : 0}
              y2=${chart ? plot.y : 0}>
              ${gradient.stops.map(
                (stop, i) =>
                  svg`<stop offset=${i / Math.max(1, gradient.stops.length - 1)}
                    style="stop-color:${stop}"></stop>`,
              )}
            </linearGradient>`
          : ''
      }
      ${
        autoPatterns
          ? Array.from({ length: series }, (_, i) =>
              renderPattern(
                `${uid}-auto${i}`,
                kinds[i % kinds.length]!,
                color(i),
              ),
            )
          : ''
      }
    </defs>`;
  }

  barClass(shape: BarShape, selected: boolean, hovered: boolean): string {
    const { classNames, barClass } = this.options;
    return [
      'war-barchart__bar',
      selected && 'war-barchart__bar--selected',
      hovered && 'war-barchart__bar--hovered',
      shape.value < 0 && 'war-barchart__bar--negative',
      classNames?.bar,
      barClass?.(shape.datum, shape.category),
    ]
      .filter(Boolean)
      .join(' ');
  }

  destroy(): void {
    this.media?.removeEventListener('change', this.follow);
    this.media = undefined;
    this.shown = '';
  }
}
