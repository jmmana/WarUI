/** Overlay placement, sub-overlay stack, cascade layers and conformance reports (pure). */

export type AppendTo = 'inline' | 'body' | 'container';

export interface PortalPlan {
  strategy: 'portal' | 'inline';
  /** Where the popup node lives; null means next to the input, inside the shadow root. */
  target: unknown;
  positioning: 'absolute' | 'fixed';
  escapesClipping: boolean;
}

/** Resolves appendTo: a body or custom-container portal escapes overflow clipping, inline does not. */
export function resolveAppendTo(
  appendTo: AppendTo,
  body: unknown,
  portalContainer?: unknown,
  positionStrategy?: 'absolute' | 'fixed',
): PortalPlan {
  if (appendTo === 'inline') {
    return {
      strategy: 'inline',
      target: null,
      positioning: positionStrategy ?? 'absolute',
      escapesClipping: false,
    };
  }
  const target =
    appendTo === 'container' && portalContainer ? portalContainer : body;
  return {
    strategy: 'portal',
    target,
    positioning: positionStrategy ?? 'fixed',
    escapesClipping: true,
  };
}

export type CloseReason = 'escape' | 'outside' | 'select' | 'programmatic';

export interface OverlayLayer {
  id: string;
  parent?: string;
  contains(node: unknown): boolean;
}

/** Overlay stack: dismissing a child never closes its parent; child clicks are never outside clicks. */
export class OverlayStack {
  private layers: OverlayLayer[] = [];
  readonly closed: Array<{ id: string; reason: CloseReason }> = [];
  push(layer: OverlayLayer): void {
    this.layers.push(layer);
  }
  get top(): OverlayLayer | undefined {
    return this.layers[this.layers.length - 1];
  }
  get ids(): string[] {
    return this.layers.map((l) => l.id);
  }
  /** Escape closes only the topmost layer. */
  escape(): string | undefined {
    const top = this.layers.pop();
    if (!top) return undefined;
    this.closed.push({ id: top.id, reason: 'escape' });
    return top.id;
  }
  /** True when the node lies outside the layer and all of its descendants. */
  isOutside(id: string, node: unknown): boolean {
    const own = this.layers.find((l) => l.id === id);
    if (!own) return true;
    const family = this.layers.filter(
      (l) => l.id === id || this.descends(l, id),
    );
    return !family.some((l) => l.contains(node));
  }
  private descends(layer: OverlayLayer, ancestor: string): boolean {
    let current: OverlayLayer | undefined = layer;
    while (current?.parent) {
      if (current.parent === ancestor) return true;
      current = this.layers.find((l) => l.id === current!.parent);
    }
    return false;
  }
  /** Outside click: dismisses layers (top first) that the node is outside of. */
  outsideClick(node: unknown): string[] {
    const dismissed: string[] = [];
    for (let i = this.layers.length - 1; i >= 0; i--) {
      const layer = this.layers[i]!;
      if (this.isOutside(layer.id, node)) {
        this.layers.splice(i, 1);
        this.closed.push({ id: layer.id, reason: 'outside' });
        dismissed.push(layer.id);
      }
    }
    return dismissed;
  }
}

export const CSS_LAYER = 'war.datepicker';

/** Wraps component CSS in a named cascade layer so app styles win without !important. */
export function layeredCss(css: string, layer = CSS_LAYER): string {
  return `@layer ${layer} {\n${css}\n}`;
}
/** Legacy build: the same CSS without the layer wrapper. */
export function unlayeredCss(css: string, layer = CSS_LAYER): string {
  const head = `@layer ${layer} {`;
  const t = css.trim();
  return t.startsWith(head)
    ? t.slice(head.length, t.lastIndexOf('}')).trim()
    : t;
}

/** Which source wins for a property: unlayered app rules beat any layer, later layers beat earlier. */
export function cascadeWinner(
  rules: Array<{ source: string; layer?: string; value: string }>,
  layerOrder: string[],
): string {
  const rank = (r: { layer?: string }) =>
    r.layer === undefined ? layerOrder.length : layerOrder.indexOf(r.layer);
  let best = rules[0]!;
  for (const r of rules) if (rank(r) >= rank(best)) best = r;
  return best.source;
}

export interface MatrixEntry {
  feature: string;
  expected: string;
  observed?: string;
}
/** Conformance report: versioned matrix of expected vs observed behaviour. */
export function conformanceReport(version: string, entries: MatrixEntry[]) {
  const rows = entries.map((e) => ({
    ...e,
    status:
      e.observed === undefined
        ? 'untested'
        : e.observed === e.expected
          ? 'pass'
          : 'fail',
  }));
  const count = (s: string) => rows.filter((r) => r.status === s).length;
  return {
    version,
    rows,
    pass: count('pass'),
    fail: count('fail'),
    untested: count('untested'),
    conformant: count('fail') === 0 && count('untested') === 0,
  };
}
