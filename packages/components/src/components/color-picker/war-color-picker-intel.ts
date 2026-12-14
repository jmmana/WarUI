import { html, nothing, type TemplateResult } from 'lit';
import { WarColorPicker } from './war-color-picker.js';
import { features, type FieldsHost } from './features.js';
import { type WarColorPickerColor } from './color.js';
import { cssHex } from './war-color-picker-swatches.js';
import {
  apcaContrast,
  checkCompliance,
  colorScale,
  contrastRatio,
  harmonyColors,
  nearestCompliant,
  simulateColorBlindness,
  type WarColorPickerCvdType,
  type WarColorPickerHarmony,
  type WarColorPickerScaleKind,
} from './intel.js';
import { deltaEOK } from './gamut.js';
import { rgbUnit, srgbToOklab } from './spaces.js';

type Rec = Record<string, unknown>;
const rec = (host: FieldsHost) => host as unknown as Rec;
const num = (host: FieldsHost, name: string, fallback: number) => {
  const v = rec(host)[name];
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
};
type Full = Required<WarColorPickerColor>;
const full = (host: FieldsHost, c: unknown, fallback: Full): Full => {
  const parsed = c === undefined ? undefined : host.parseAny(c as string);
  return parsed
    ? { h: parsed.h, s: parsed.s, v: parsed.v, a: parsed.a ?? 1 }
    : fallback;
};
/** Default background: white, assembled at runtime. */
const WHITE: Full = { h: 0, s: 0, v: 100, a: 1 };

const MESSAGES: Record<string, string> = {
  contrast: 'Contrast {ratio} to 1',
  pass: 'passes',
  fail: 'fails',
  eyedropper: 'Pick a color from the screen',
  unsupported: 'The eyedropper is not available in this browser.',
};
const say = (
  host: FieldsHost,
  key: string,
  values: Record<string, unknown> = {},
) => {
  const custom = (rec(host).messages as Record<string, string> | undefined)?.[
    key
  ];
  return (custom ?? MESSAGES[key] ?? key).replace(
    /\{(\w+)\}/g,
    (_m, k: string) => String((values[k] as string | number | undefined) ?? ''),
  );
};
const digits = (host: FieldsHost) =>
  Math.min(6, Math.max(0, Math.trunc(num(host, 'contrastPrecision', 2))));
const showRatio = (host: FieldsHost, ratio: number) => {
  const text = ratio.toFixed(digits(host));
  const locale = rec(host).locale as string | undefined;
  if (!locale) return text;
  try {
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: digits(host),
      maximumFractionDigits: digits(host),
    }).format(Number(text));
  } catch {
    return text;
  }
};

interface Reference {
  color: Full;
  label: string;
}
function references(host: FieldsHost): Reference[] {
  const list = rec(host).contrastBackgrounds as
    | (string | { color: string | WarColorPickerColor; label?: string })[]
    | undefined;
  if (list?.length)
    return list.map((entry, i) => {
      const input =
        typeof entry === 'string' || !('color' in entry)
          ? { color: entry }
          : entry;
      return {
        color: full(host, input.color, WHITE),
        label: input.label ?? `Background ${i + 1}`,
      };
    });
  return [
    {
      color: full(host, rec(host).contrastBackground, WHITE),
      label: 'Background',
    },
  ];
}
function ratioFor(
  host: FieldsHost,
  other: Full,
  color: Full = host.color,
): number {
  const role = rec(host).contrastRole === 'background';
  const mode =
    rec(host).contrastAlphaMode === 'composite' ? 'composite' : 'ignore';
  const backdrop = rec(host).contrastBackdrop;
  const b = backdrop === undefined ? undefined : full(host, backdrop, WHITE);
  return role
    ? contrastRatio(other, color, mode, b)
    : contrastRatio(color, other, mode, b);
}

const last = new WeakMap<FieldsHost, string>();
const announced = new WeakMap<FieldsHost, number>();
function contrastBlock(host: FieldsHost): TemplateResult | typeof nothing {
  const h = rec(host);
  if (!h.showContrast && !h.showContrastBadges && !h.apca) return nothing;
  const refs = references(host);
  const size = h.contrastTextSize === 'large' ? 'large' : 'normal';
  const levels = (h.contrastLevels as string[] | undefined) ?? ['AA', 'AAA'];
  const rows = refs.map((ref) => {
    const ratio = ratioFor(host, ref.color);
    const c = checkCompliance(ratio, size);
    return { ref, ratio, c };
  });
  const signature = JSON.stringify(
    rows.map((r) => [
      r.ref.label,
      r.ratio.toFixed(digits(host)),
      r.c.AA,
      r.c.AAA,
    ]),
  );
  if (last.get(host) !== signature) {
    const first = last.has(host);
    last.set(host, signature);
    queueMicrotask(() => {
      host.event('contrastChange', {
        ratios: rows.map((r) => ({ label: r.ref.label, ratio: r.ratio })),
        ratio: rows[0]!.ratio,
      });
      if (first)
        host.event('complianceChange', {
          results: rows.map((r) => ({
            label: r.ref.label,
            AA: r.c.AA,
            AAA: r.c.AAA,
          })),
        });
    });
    if (h.announceContrast) {
      window.clearTimeout(announced.get(host));
      announced.set(
        host,
        window.setTimeout(
          () => host.requestUpdate(),
          num(host, 'announceDelay', 500),
        ),
      );
    }
  }
  const renderer = h.badgeRenderer as
    | ((info: {
        level: string;
        pass: boolean;
        ratio: number;
      }) => TemplateResult | string)
    | undefined;
  return html`<div class="contrast" role="group" aria-label="Contrast">
    ${rows.map(
      ({ ref, ratio, c }) =>
        html`<div class="crow" data-ref=${ref.label}>
          ${
            h.showContrast
              ? html`<span class="ratio" data-ratio
                  >${showRatio(host, ratio)}:1</span
                >`
              : nothing
          }
          <span class="ref">${ref.label}</span>
          ${
            h.showContrastBadges
              ? levels.map((level) => {
                  const pass = level === 'AAA' ? c.AAA : c.AA;
                  let custom: TemplateResult | string | undefined;
                  try {
                    custom = renderer?.({ level, pass, ratio });
                  } catch {
                    custom = undefined;
                  }
                  return html`<span
                    class=${`badge ${pass ? 'pass' : 'fail'}`}
                    data-level=${level}
                    >${
                      custom ??
                      html`${level}
                        <span class="sr"
                          >${pass ? say(host, 'pass') : say(host, 'fail')}</span
                        >`
                    }</span
                  >`;
                })
              : nothing
          }
          ${
            h.apca
              ? html`<span class="apca" data-apca
                  >Lc ${apcaText(host, ref.color)}</span
                >`
              : nothing
          }
        </div>`,
    )}
    ${
      h.announceContrast
        ? html`<span class="sr" role="status" aria-live="polite"
            >${say(host, 'contrast', { ratio: showRatio(host, rows[0]!.ratio) })}</span
          >`
        : nothing
    }
  </div>`;
}
function apcaText(host: FieldsHost, bg: Full): string {
  const lc = apcaContrast(host.color, bg);
  const value =
    rec(host).apcaPolarityDisplay === 'absolute' ? Math.abs(lc) : lc;
  return value.toFixed(1);
}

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
const harmonyOptions = (host: FieldsHost) => ({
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
function scaleOf(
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

function render(host: FieldsHost): TemplateResult | undefined {
  const h = rec(host);
  const parts: (TemplateResult | typeof nothing)[] = [contrastBlock(host)];
  const hs = harmonyList(host);
  if (hs.length)
    parts.push(
      html`<div class="harmonies" role="group" aria-label="Harmonies">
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
      </div>`,
    );
  const ss = scaleList(host);
  if (ss.length)
    parts.push(
      html`<div class="scales" role="group" aria-label="Scales">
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
      </div>`,
    );
  if (h.cvdSimulation) {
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
    parts.push(
      html`<div class="cvd" role="group" aria-label="Color vision preview">
        ${sims.map(
          ({ t, c }) =>
            html`<span class="cvd-item" data-cvd=${t}>
              <span class="chip" data-swatch=${cssHex(c)}></span>${t}
            </span>`,
        )}
      </div>`,
    );
  }
  const safe = features.safe?.hint(host as never);
  if (safe) parts.push(safe);
  const gamut = features.gamut?.render(host as never);
  if (gamut) parts.push(gamut);
  if (parts.every((p) => p === nothing)) return undefined;
  return html`<section data-panel="insights" aria-label="Color insights">
    <style>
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
    </style>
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
async function copyScale(host: FieldsHost, kind: WarColorPickerScaleKind) {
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

/* Eyedropper -------------------------------------------------------------- */
interface EyeDropperLike {
  open(options?: { signal?: AbortSignal }): Promise<{ sRGBHex: string }>;
}
const active = new WeakMap<FieldsHost, AbortController>();
const eyedropperActive = new WeakSet<FieldsHost>();
const dropperCtor = (host: FieldsHost) =>
  (rec(host).eyeDropperImpl as (new () => EyeDropperLike) | undefined) ??
  (
    host.ownerDocument.defaultView as unknown as {
      EyeDropper?: new () => EyeDropperLike;
    }
  )?.EyeDropper;
const supported = (host: FieldsHost) => Boolean(dropperCtor(host));
const dropperFailed = (host: FieldsHost, reason: string, error?: unknown) =>
  (
    rec(host).onEyeDropperError as
      ((reason: string, error?: unknown) => void) | undefined
  )?.(reason, error);
async function openEyedropper(
  host: FieldsHost,
  options: { signal?: AbortSignal } = {},
): Promise<string | undefined> {
  const Ctor = dropperCtor(host);
  if (!Ctor || host.disabled || host.readonly) {
    host.event('eyedropperError', { reason: 'unsupported' });
    dropperFailed(host, 'unsupported');
    return undefined;
  }
  const controller = new AbortController();
  options.signal?.addEventListener('abort', () => controller.abort(), {
    once: true,
  });
  active.set(host, controller);
  eyedropperActive.add(host);
  host.event('eyedropperStart', {});
  host.requestUpdate();
  try {
    const { sRGBHex } = await new Ctor().open({ signal: controller.signal });
    rec(host).inputSource = 'eyedropper';
    host.setColor(sRGBHex);
    rec(host).inputSource = undefined;
    host.event('eyedropperPick', { color: sRGBHex });
    return sRGBHex;
  } catch (error) {
    const aborted = (error as { name?: string })?.name === 'AbortError';
    host.event(aborted ? 'eyedropperCancel' : 'eyedropperError', {
      reason: aborted ? 'cancelled' : 'failed',
      error,
    });
    if (!aborted) dropperFailed(host, 'failed', error);
    return undefined;
  } finally {
    active.delete(host);
    eyedropperActive.delete(host);
    host.requestUpdate();
  }
}
/** Samples one pixel of an image or canvas at a client point (the fallback source). */
function sampleSource(
  host: FieldsHost,
  source: HTMLImageElement | HTMLCanvasElement,
  clientX: number,
  clientY: number,
): string | undefined {
  const box = source.getBoundingClientRect();
  const width =
    (source as HTMLCanvasElement).width ||
    (source as HTMLImageElement).naturalWidth;
  const height =
    (source as HTMLCanvasElement).height ||
    (source as HTMLImageElement).naturalHeight;
  if (!box.width || !box.height || !width || !height) return undefined;
  const canvas = host.ownerDocument.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return undefined;
  ctx.drawImage(source, 0, 0);
  const x = Math.min(
    width - 1,
    Math.max(0, Math.floor(((clientX - box.left) / box.width) * width)),
  );
  const y = Math.min(
    height - 1,
    Math.max(0, Math.floor(((clientY - box.top) / box.height) * height)),
  );
  const [r, g, b] = ctx.getImageData(x, y, 1, 1).data;
  return `#${[r, g, b].map((n) => n!.toString(16).padStart(2, '0')).join('')}`;
}
function eyedropper(host: FieldsHost): TemplateResult | undefined {
  const h = rec(host);
  if (!h.eyedropper) return undefined;
  const label =
    (h.eyedropperButtonLabel as string | undefined) ?? say(host, 'eyedropper');
  const fallback =
    typeof h.eyedropperFallback === 'string' ? h.eyedropperFallback : 'hide';
  if (supported(host))
    return html`<button
      type="button"
      class="eye"
      aria-label=${label}
      aria-pressed=${eyedropperActive.has(host) ? 'true' : 'false'}
      ?disabled=${host.disabled || host.readonly}
      @click=${() => {
        if (eyedropperActive.has(host)) active.get(host)?.abort();
        else void openEyedropper(host);
      }}
    >
      ${label}
    </button>`;
  if (fallback === 'message')
    return html`<span class="eye-note" role="note"
      >${h.eyedropperUnsupportedText ?? say(host, 'unsupported')}</span
    >`;
  if (fallback === 'source') {
    const source = h.eyedropperFallbackSource as
      HTMLImageElement | HTMLCanvasElement | undefined;
    if (source)
      return html`<button
        type="button"
        class="eye"
        @click=${() => {
          const once = (e: Event) => {
            const p = e as MouseEvent;
            const hex = sampleSource(host, source, p.clientX, p.clientY);
            if (hex) {
              host.setColor(hex);
              host.event('eyedropperPick', { color: hex, source: 'fallback' });
            }
          };
          source.addEventListener('click', once, { once: true });
          host.event('eyedropperStart', { source: 'fallback' });
        }}
      >
        ${label}
      </button>`;
  }
  return undefined;
}

for (const [name, type] of [
  ['showContrast', Boolean],
  ['contrastPrecision', Number],
  ['contrastRole', String],
  ['contrastAlphaMode', String],
  ['contrastTextSize', String],
  ['showContrastBadges', Boolean],
  ['apca', Boolean],
  ['apcaPolarityDisplay', String],
  ['harmonySpace', String],
  ['analogousAngle', Number],
  ['analogousCount', Number],
  ['tetradicVariant', String],
  ['tetradicOffset', Number],
  ['scaleSteps', Number],
  ['scaleMixSpace', String],
  ['swatchContrast', Boolean],
  ['swatchContrastLevel', String],
  ['swatchContrastFormat', String],
  ['cvdSimulation', Boolean],
  ['cvdSeverity', Number],
  ['cvdPaletteMode', Boolean],
  ['cvdDistinctThreshold', Number],
  ['announceContrast', Boolean],
  ['announceDelay', Number],
  ['eyedropper', Boolean],
  ['eyedropperButtonLabel', String],
  ['eyedropperFallback', String],
  ['eyedropperUnsupportedText', String],
] as const)
  WarColorPicker.createProperty(name, {
    type,
    attribute: name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
  });
for (const name of [
  'contrastBackground',
  'contrastBackgrounds',
  'contrastBackdrop',
  'contrastLevels',
  'badgeRenderer',
  'harmonies',
  'colorScales',
  'cvdTypes',
  'messages',
  'eyedropperFallbackSource',
  'eyeDropperImpl',
  'clipboardImpl',
  'resizeObserverImpl',
  'onEyeDropperError',
])
  WarColorPicker.createProperty(name, { attribute: false });

Object.defineProperties(WarColorPicker.prototype, {
  getContrastRatio: {
    value(this: FieldsHost, fg?: unknown, bg?: unknown) {
      const f = full(this, fg, this.color);
      return ratioFor(this, full(this, bg, references(this)[0]!.color), f);
    },
  },
  getApcaContrast: {
    value(this: FieldsHost, fg?: unknown, bg?: unknown) {
      return apcaContrast(
        full(this, fg, this.color),
        full(this, bg, references(this)[0]!.color),
      );
    },
  },
  checkCompliance: {
    value(
      this: FieldsHost,
      ratio?: number,
      size: 'normal' | 'large' = 'normal',
    ) {
      return checkCompliance(
        ratio ?? ratioFor(this, references(this)[0]!.color),
        size,
      );
    },
  },
  getHarmony: {
    value(this: FieldsHost, type: WarColorPickerHarmony) {
      return harmonyColors(this.color, type, harmonyOptions(this)).map(cssHex);
    },
  },
  getScale: {
    value(this: FieldsHost, kind: WarColorPickerScaleKind, steps?: number) {
      return scaleOf(this, kind, steps).map(cssHex);
    },
  },
  copyScale: {
    value(this: FieldsHost, kind: WarColorPickerScaleKind) {
      return copyScale(this, kind);
    },
  },
  simulateCvd: {
    value(this: FieldsHost, type: WarColorPickerCvdType, severity = 1) {
      return cssHex(simulateColorBlindness(this.color, type, severity));
    },
  },
  suggestCompliantColor: {
    value(
      this: FieldsHost,
      options: {
        target?: number;
        direction?: 'auto' | 'lighter' | 'darker';
        background?: unknown;
      } = {},
    ) {
      const bg = full(this, options.background, references(this)[0]!.color);
      const c = nearestCompliant(
        this.color,
        bg,
        options.target ?? 4.5,
        options.direction,
      );
      return c ? cssHex(c) : undefined;
    },
  },
  openEyedropper: {
    value(this: FieldsHost, options?: { signal?: AbortSignal }) {
      return openEyedropper(this, options);
    },
  },
});
Object.defineProperty(WarColorPicker.prototype, 'eyedropperSupported', {
  get(this: FieldsHost) {
    return supported(this);
  },
});
Object.defineProperty(WarColorPicker.prototype, 'eyedropperActive', {
  get(this: FieldsHost) {
    return eyedropperActive.has(this);
  },
});

features.intel = { render, eyedropper };
