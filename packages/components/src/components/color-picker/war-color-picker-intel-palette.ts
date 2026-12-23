import { renderStyleElement } from '../../base/style-element.js';
import { type FieldsHost, features } from './features.js';
import { type TemplateResult, html, nothing } from 'lit';
import { cssHex } from './war-color-picker-swatches.js';
import { checkCompliance, type WarColorPickerHarmony, type WarColorPickerScaleKind, colorScale, harmonyColors, type WarColorPickerCvdType, simulateColorBlindness } from './intel.js';
import { deltaEOK } from './gamut.js';
import { srgbToOklab, rgbUnit } from './spaces.js';
import { type Full, rec, references, ratioFor, showRatio, num } from './war-color-picker-intel-internals.js';
import { contrastBlock } from './war-color-picker-intel-contrast.js';

function swatchButton(
  host: FieldsHost,
  color: Full,
  label: string,
  kind: string,
  extra?: string,
): TemplateResult {
  return html`<button
    type="button"
    class="isw"
    data-kind=${kind}
    data-hex=${cssHex(color)}
    aria-label=${extra ? `${label}, ${extra}` : label}
    title=${label}
    @click=${() => {
      if (host.disabled || host.readonly) return;
      host.setColor(color);
      host.event(kind === 'scale' ? 'scaleSelect' : 'harmonySelect', {
        color: cssHex(color),
        label,
      });
    }}
  >
    <span class="chip" data-swatch=${cssHex(color)}></span>
    ${extra ? html`<span class="note">${extra}</span>` : nothing}
  </button>`;
}

function annotation(host: FieldsHost, color: Full): string | undefined {
  const h = rec(host);
  if (!h.swatchContrast) return undefined;
  const bg = references(host)[0]!.color;
  const ratio = ratioFor(host, bg, color);
  const c = checkCompliance(ratio, 'normal');
  const level = h.swatchContrastLevel === 'AAA' ? c.AAA : c.AA;
  return h.swatchContrastFormat === 'pass'
    ? level
      ? 'pass'
      : 'fail'
    : `${showRatio(host, ratio)}:1`;
}

export const harmonyOptions = (host: FieldsHost) => ({
  space: (rec(host).harmonySpace as 'hsl' | 'oklch' | undefined) ?? 'hsl',
  analogousAngle: num(host, 'analogousAngle', 30),
  analogousCount: num(host, 'analogousCount', 2),
  tetradicVariant: rec(host).tetradicVariant as
    'square' | 'rectangle' | undefined,
  tetradicOffset: num(host, 'tetradicOffset', 60),
});

const harmonyList = (host: FieldsHost) =>
  (rec(host).harmonies as WarColorPickerHarmony[] | undefined) ?? [];

const scaleList = (host: FieldsHost) =>
  (rec(host).colorScales as WarColorPickerScaleKind[] | undefined) ?? [];

export function scaleOf(
  host: FieldsHost,
  kind: WarColorPickerScaleKind,
  steps?: number,
) {
  return colorScale(
    host.color,
    kind,
    steps ?? num(host, 'scaleSteps', 5),
    rec(host).scaleMixSpace === 'srgb' ? 'srgb' : 'oklab',
  );
}

const distinctEnough = (a: Full, b: Full, threshold: number) =>
  deltaEOK(srgbToOklab(rgbUnit(a)), srgbToOklab(rgbUnit(b))) >= threshold;


/** Renders the harmony swatch rows. */
function renderHarmonies(host: FieldsHost, hs: ReturnType<typeof harmonyList>): TemplateResult {
  return html`<div class="harmonies" role="group" aria-label="Harmonies">
    ${hs.map(
      (type) =>
        html`<div class="hrow" data-harmony=${type}>
          <span class="rl">${type}</span>
          ${harmonyColors(host.color, type, harmonyOptions(host)).map((c) =>
            swatchButton(
              host,
              c,
              `${type} ${cssHex(c)}`,
              'harmony',
              annotation(host, c),
            ),
          )}
        </div>`,
    )}
  </div>`;
}


/** Renders the tint and shade scale rows. */
function renderScales(host: FieldsHost, ss: ReturnType<typeof scaleList>): TemplateResult {
  return html`<div class="scales" role="group" aria-label="Scales">
    ${ss.map(
      (kind) =>
        html`<div class="hrow" data-scale=${kind}>
          <span class="rl">${kind}</span>
          ${scaleOf(host, kind).map((c, i) =>
            swatchButton(
              host,
              c,
              `${kind} ${i + 1}`,
              'scale',
              annotation(host, c),
            ),
          )}
          <button
            type="button"
            class="copy-scale"
            @click=${() => void copyScale(host, kind)}
          >
            Copy
          </button>
        </div>`,
    )}
  </div>`;
}


/** Renders the colour-vision-deficiency preview chips. */
function renderCvdPreview(host: FieldsHost): TemplateResult {
  const h = rec(host);
  const types =
    (h.cvdTypes as WarColorPickerCvdType[] | undefined) ??
    (['protanopia', 'deuteranopia', 'tritanopia'] as WarColorPickerCvdType[]);
  const severity = num(host, 'cvdSeverity', 1);
  const sims = types.map((t) => ({
    t,
    c: simulateColorBlindness(host.color, t, severity),
  }));
  if (h.cvdPaletteMode)
    conflicts(
      host,
      sims.map((s) => s.c),
    );
  return html`<div class="cvd" role="group" aria-label="Color vision preview">
      ${sims.map(
        ({ t, c }) =>
          html`<span class="cvd-item" data-cvd=${t}>
            <span class="chip" data-swatch=${cssHex(c)}></span>${t}
          </span>`,
      )}
    </div>`;
}

/** Renders the colour insights panel, or nothing without insights. */
export function render(host: FieldsHost): TemplateResult | undefined {
  const h = rec(host);
  const parts: (TemplateResult | typeof nothing)[] = [contrastBlock(host)];
  const hs = harmonyList(host);
  if (hs.length) parts.push(renderHarmonies(host, hs));
  const ss = scaleList(host);
  if (ss.length) parts.push(renderScales(host, ss));
  if (h.cvdSimulation) parts.push(renderCvdPreview(host));
  const safe = features.safe?.hint(host as never);
  if (safe) parts.push(safe);
  const gamut = features.gamut?.render(host as never);
  if (gamut) parts.push(gamut);
  if (parts.every((p) => p === nothing)) return undefined;
  return html`<section data-panel="insights" aria-label="Color insights">
    ${renderStyleElement(`
      .contrast,.harmonies,.scales,.cvd{display:grid;gap:6px}
      .crow,.hrow{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
      .badge{border:1px solid currentColor;border-radius:4px;padding:0 4px;font-size:12px}
      .badge.fail{opacity:.6;text-decoration:line-through}
      .isw{padding:2px;border:1px solid currentColor;border-radius:4px;background:none;color:inherit;cursor:pointer;display:grid}
      .chip{display:block;inline-size:20px;block-size:20px;border-radius:3px;background:var(--chip)}
      .note,.rl{font-size:11px}
      .sr{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%)}
      ${[...new Set(parts.length ? collectChips(host) : [])]
        .map((hex) => `.chip[data-swatch="${hex}"]{--chip:${hex}}`)
        .join('')}
    `)}
    ${parts}
  </section>`;
}

/** Every colour shown as a chip, so one rule per colour can paint it without inline styles. */
function collectChips(host: FieldsHost): string[] {
  const out: string[] = [];
  for (const type of harmonyList(host))
    for (const c of harmonyColors(host.color, type, harmonyOptions(host)))
      out.push(cssHex(c));
  for (const kind of scaleList(host))
    for (const c of scaleOf(host, kind)) out.push(cssHex(c));
  if (rec(host).cvdSimulation) {
    const types =
      (rec(host).cvdTypes as WarColorPickerCvdType[] | undefined) ??
      (['protanopia', 'deuteranopia', 'tritanopia'] as WarColorPickerCvdType[]);
    for (const t of types)
      out.push(
        cssHex(
          simulateColorBlindness(host.color, t, num(host, 'cvdSeverity', 1)),
        ),
      );
  }
  return out;
}

const reported = new WeakMap<FieldsHost, string>();

/** Warns when two simulated colours of the palette can no longer be told apart. */
function conflicts(host: FieldsHost, simulated: Full[]): void {
  const threshold = num(host, 'cvdDistinctThreshold', 0.02);
  const pairs: [number, number][] = [];
  simulated.forEach((a, i) =>
    simulated.slice(i + 1).forEach((b, j) => {
      if (!distinctEnough(a, b, threshold)) pairs.push([i, i + 1 + j]);
    }),
  );
  const key = JSON.stringify(pairs);
  if (pairs.length && reported.get(host) !== key) {
    reported.set(host, key);
    queueMicrotask(() => host.event('cvdConflict', { pairs }));
  } else if (!pairs.length) reported.delete(host);
}

export async function copyScale(host: FieldsHost, kind: WarColorPickerScaleKind) {
  const text = scaleOf(host, kind).map(cssHex).join(', ');
  const clip =
    (rec(host).clipboardImpl as Clipboard | undefined) ??
    host.ownerDocument.defaultView?.navigator.clipboard;
  host.event('copy', { format: `scale:${kind}`, text });
  try {
    await clip?.writeText(text);
  } catch {
    host.event('copyFallback', { format: `scale:${kind}`, text });
  }
  return text;
}
