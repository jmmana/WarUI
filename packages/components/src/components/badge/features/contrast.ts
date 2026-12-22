/** Advisory contrast check: a custom colour under 4.5:1 sets `data-contrast-warning`. */
import type { parseColorStops, computeContrastRatio } from '../badge-color.js';
import type { WarBadge } from '../war-badge.js';

interface ContrastHost {
  customFill: { value: string; kind: 'solid' | 'gradient' } | undefined;
  customForeground: string | undefined;
  appearance: string | undefined;
  emitWarning(message: string): void;
}

/** First-load helpers, passed in so the chunk imports nothing from the core. */
export interface ContrastTools {
  parseColorStops: typeof parseColorStops;
  computeContrastRatio: typeof computeContrastRatio;
  minimum: number;
}

/** Sets or removes the warning from the custom colour and the text colour. */
export function syncContrast(host: WarBadge, tools: ContrastTools): void {
  const h = host as unknown as ContrastHost;
  const fill = h.customFill;
  let isWarning = false;
  if (fill && (fill.kind === 'gradient' || h.appearance === 'filled')) {
    const base = host.renderRoot.querySelector<HTMLElement>('[part=base]');
    const foreground =
      h.customForeground ??
      (base
        ? host.ownerDocument.defaultView?.getComputedStyle(base).color
        : undefined);
    if (foreground) {
      const ratios = (
        fill.kind === 'gradient' ? tools.parseColorStops(fill.value) : [fill.value]
      )
        .map((stop) => tools.computeContrastRatio(stop, foreground))
        .filter((ratio): ratio is number => ratio !== undefined);
      isWarning = ratios.length > 0 && Math.min(...ratios) < tools.minimum;
    }
  }
  host.toggleAttribute('data-contrast-warning', isWarning);
  if (isWarning)
    h.emitWarning(
      `the custom colour has less than ${tools.minimum}:1 contrast with its text.`,
    );
}
