import { html, type TemplateResult } from 'lit';
import { WarColorPicker } from './war-color-picker.js';
import { features, type SwatchesHost } from './features.js';
import { serializeColor, type WarColorPickerColor } from './color.js';
import { apcaContrast } from './intel.js';
import {
  APCA_TARGETS,
  GRID,
  LEVEL_RATIO,
  apcaTest,
  clampLc,
  contour,
  safeGrid,
  wcagTest,
  type SafeTest,
  type WarColorPickerOverlayLevel,
} from './safe.js';

type Rec = Record<string, unknown>;
type Full = Required<WarColorPickerColor>;
const rec = (host: SwatchesHost) => host as unknown as Rec;
const WHITE: Full = { h: 0, s: 0, v: 100, a: 1 };
const paint = (c: WarColorPickerColor) => serializeColor(c, 'rgb');

const background = (host: SwatchesHost): Full => {
  const raw = rec(host).contrastBackground as string | undefined;
  const p = raw === undefined ? undefined : host.parseAny(raw);
  return p ? { h: p.h, s: p.s, v: p.v, a: p.a ?? 1 } : WHITE;
};
const levelOf = (host: SwatchesHost): WarColorPickerOverlayLevel => {
  const l = rec(host).contrastOverlayLevel as string;
  return l in LEVEL_RATIO ? (l as WarColorPickerOverlayLevel) : 'AA';
};
const targets = (host: SwatchesHost): Record<string, number> => ({
  ...APCA_TARGETS,
  ...(rec(host).apcaTargets as Record<string, number> | undefined),
});
/** The Lc in force: a preset name or a custom number, 0 to 108. */
const lcOf = (host: SwatchesHost): number => {
  const t = rec(host).contrastOverlayTarget;
  if (typeof t === 'number') return clampLc(t);
  return clampLc(
    targets(host)[typeof t === 'string' ? t : 'body'] ?? APCA_TARGETS.body!,
  );
};
/** The algorithm in force; apca without the apca option falls back to wcag with a warning. */
function algorithm(host: SwatchesHost): 'wcag' | 'apca' {
  if (rec(host).contrastOverlayAlgorithm !== 'apca') return 'wcag';
  if (!rec(host).apca) {
    host.warn(
      'contrastOverlayAlgorithm "apca" needs apca enabled; using WCAG.',
    );
    return 'wcag';
  }
  return 'apca';
}
const isBackground = (host: SwatchesHost) =>
  rec(host).contrastRole === 'background';
function testFor(host: SwatchesHost, algo: 'wcag' | 'apca'): SafeTest {
  const bg = background(host),
    role = isBackground(host);
  return algo === 'apca'
    ? apcaTest(bg, lcOf(host), role)
    : wcagTest(bg, levelOf(host), role);
}
const gridOf = (host: SwatchesHost, algo: 'wcag' | 'apca') => {
  const [cols, rows] =
    GRID[
      (rec(host).contrastOverlayResolution as keyof typeof GRID) in GRID
        ? (rec(host).contrastOverlayResolution as keyof typeof GRID)
        : 'medium'
    ];
  return safeGrid(host.color.h, testFor(host, algo), cols, rows);
};
const sheets = new WeakSet<ShadowRoot>();
const CSS = `.safe-overlay{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;forced-color-adjust:none}.safe-hint{margin:4px 0;font-size:12px}`;
const cache = new WeakMap<SwatchesHost, string>();

/** Hatches or dims the cells that fail the contrast target. */
function drawUnsafeCells(
  ctx: CanvasRenderingContext2D,
  grid: boolean[][],
  style: string,
  cw: number,
  ch: number,
  pens: { dark: string; dim: string },
): void {
  const { dark, dim } = pens;
    grid.forEach((line, r) =>
      line.forEach((safe, c) => {
        if (safe) return;
        if (style === 'dim') {
          ctx.fillStyle = dim;
          ctx.fillRect(c * cw, r * ch, cw, ch);
        } else if ((c + r) % 2 === 0) {
          ctx.strokeStyle = dark;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(c * cw, (r + 1) * ch);
          ctx.lineTo((c + 1) * cw, r * ch);
          ctx.stroke();
        }
      }),
    );
}

/** Strokes the safe-region boundary, dashed for the second algorithm. */
function drawContour(
  ctx: CanvasRenderingContext2D,
  edges: ReturnType<typeof contour>,
  cell: { cw: number; ch: number; dashed: boolean },
  [light, dark]: [string, string],
): void {
  const { cw, ch, dashed } = cell;
  for (const [pen, width] of [
    [light, 3],
    [dark, 1.5],
  ] as const) {
    ctx.strokeStyle = pen;
    ctx.lineWidth = width;
    ctx.setLineDash(dashed ? [4, 3] : []);
    ctx.beginPath();
    for (const [x1, y1, x2, y2] of edges) {
      ctx.moveTo(x1 * cw, y1 * ch);
      ctx.lineTo(x2 * cw, y2 * ch);
    }
    ctx.stroke();
  }
}

function draw(
  host: SwatchesHost,
  canvas: HTMLCanvasElement,
  algo: 'wcag' | 'apca',
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = 180;
  canvas.height = 120;
  const style =
    (rec(host).contrastOverlayStyle as string | undefined) ?? 'hatch';
  const compare = Boolean(rec(host).contrastOverlayCompare);
  const algos: ('wcag' | 'apca')[] =
    compare && rec(host).apca ? ['wcag', 'apca'] : [algo];
  const dark = paint({ h: 0, s: 0, v: 0, a: 0.85 });
  const light = paint({ h: 0, s: 0, v: 100, a: 0.95 });
  const dim = paint({ h: 0, s: 0, v: 0, a: 0.5 });
  algos.forEach((a, index) => {
    const grid = gridOf(host, a);
    const rows = grid.length,
      cols = grid[0]!.length;
    const cw = canvas.width / cols,
      ch = canvas.height / rows;
    if (index === 0 && style !== 'contour-only') {
      drawUnsafeCells(ctx, grid, style, cw, ch, { dark, dim });
    }
    const edges = contour(grid);
    drawContour(ctx, edges, { cw, ch, dashed: a === 'apca' && compare }, [light, dark]);
  });
  ctx.setLineDash([]);
}

function update(host: SwatchesHost): void {
  const root = host.shadowRoot;
  const area = root?.querySelector<HTMLElement>('[data-panel="area"] .area');
  if (!root || !area) return;
  const existing = area.querySelector<HTMLCanvasElement>('.safe-overlay');
  if (!rec(host).contrastOverlay) {
    existing?.remove();
    cache.delete(host);
    return;
  }
  if (!sheets.has(root) && typeof CSSStyleSheet !== 'undefined') {
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS);
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
      sheets.add(root);
    } catch {
      /* constructable stylesheets unavailable */
    }
  }
  const canvas =
    existing ??
    area.appendChild(
      Object.assign(host.ownerDocument.createElement('canvas'), {
        className: 'safe-overlay',
      }),
    );
  canvas.setAttribute('aria-hidden', 'true');
  const algo = algorithm(host);
  const key = JSON.stringify([
    host.color.h,
    background(host),
    levelOf(host),
    rec(host).contrastOverlayStyle,
    rec(host).contrastOverlayResolution,
    algo,
    algo === 'apca' ? lcOf(host) : 0,
    rec(host).contrastOverlayCompare,
    rec(host).contrastRole,
  ]);
  if (existing && cache.get(host) === key) return;
  cache.set(host, key);
  draw(host, canvas, algo);
}

const chips = (host: SwatchesHost) =>
  Object.entries(targets(host)).map(([use, lc]) => {
    const met =
      Math.abs(
        isBackground(host)
          ? apcaContrast(background(host), host.color)
          : apcaContrast(host.color, background(host)),
      ) >= lc;
    return html`<span class="guidance" data-use=${use} data-met=${met}
      >${use} Lc ${lc}: ${met ? 'meets' : 'below'} (guidance)</span
    > `;
  });

function hint(host: SwatchesHost): TemplateResult | undefined {
  if (!rec(host).contrastOverlay) return undefined;
  const algo = algorithm(host);
  const compare = Boolean(rec(host).contrastOverlayCompare) && !!rec(host).apca;
  const test = testFor(host, algo);
  const none = !gridOf(host, algo).some((line) => line.some(Boolean));
  const label =
    algo === 'apca' ? `APCA Lc ${lcOf(host)}` : `WCAG ${levelOf(host)}`;
  const inside = test(host.color);
  const wcagInside = wcagTest(
    background(host),
    levelOf(host),
    isBackground(host),
  )(host.color);
  return html`<p class="safe-hint" data-safe-hint data-inside=${inside}>
    ${
      none
        ? 'No compliant colors at this hue.'
        : `Current color is ${inside ? 'inside' : 'outside'} the ${label} safe region.`
    }
    ${
      compare
        ? html`<span data-legend
            >Solid line: WCAG ${levelOf(host)}
            (${wcagInside ? 'inside' : 'outside'}). Dashed line: APCA Lc
            ${lcOf(host)}.</span
          > `
        : ''
    }
    ${rec(host).apca && (algo === 'apca' || rec(host).apcaTargets) ? chips(host) : ''}
  </p>`;
}

for (const [name, type] of [
  ['contrastOverlay', Boolean],
  ['contrastOverlayLevel', String],
  ['contrastOverlayStyle', String],
  ['contrastOverlayResolution', String],
  ['contrastOverlayAlgorithm', String],
  ['contrastOverlayCompare', Boolean],
] as const)
  WarColorPicker.createProperty(name, {
    type,
    attribute: name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
  });
for (const name of ['apcaTargets', 'contrastOverlayTarget'])
  WarColorPicker.createProperty(name, { attribute: false });

features.safe = { hint };
features.after.push(update);
