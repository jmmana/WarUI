import type { FieldsHost } from './features.js';
import { checkCompliance, apcaContrast } from './intel.js';
import { type TemplateResult, html, nothing } from 'lit';
import { type Reference, rec, digits, num, say, showRatio, references, ratioFor, type Full } from './war-color-picker-intel-internals.js';

const last = new WeakMap<FieldsHost, string>();

const announced = new WeakMap<FieldsHost, number>();

type ContrastRow = {
  ref: Reference;
  ratio: number;
  c: ReturnType<typeof checkCompliance>;
};


/** Emits contrast events when the ratios change and schedules the announcement. */
function trackContrastChange(host: FieldsHost, rows: ContrastRow[]): void {
  const h = rec(host);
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
}


type BadgeRenderer =
  | ((info: { level: string; pass: boolean; ratio: number }) => TemplateResult | string)
  | undefined;


/** Renders one pass/fail contrast badge, honouring a custom renderer. */
function renderBadge(
  host: FieldsHost,
  level: string,
  c: ContrastRow['c'],
  ratio: number,
  renderer:
    | ((info: { level: string; pass: boolean; ratio: number }) => TemplateResult | string)
    | undefined,
): TemplateResult {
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
}


/** Renders one reference row: ratio, badges and APCA lightness contrast. */
function renderContrastRow(
  host: FieldsHost,
  { ref, ratio, c }: ContrastRow,
  levels: string[],
  renderer: BadgeRenderer,
): TemplateResult {
  const h = rec(host);
  return html`<div class="crow" data-ref=${ref.label}>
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
        ? levels.map((level) => renderBadge(host, level, c, ratio, renderer))
        : nothing
    }
    ${
      h.apca
        ? html`<span class="apca" data-apca
            >Lc ${apcaText(host, ref.color)}</span
          >`
        : nothing
    }
  </div>`;
}


export function contrastBlock(host: FieldsHost): TemplateResult | typeof nothing {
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
  trackContrastChange(host, rows);
  const renderer = h.badgeRenderer as
    | ((info: {
        level: string;
        pass: boolean;
        ratio: number;
      }) => TemplateResult | string)
    | undefined;
  return html`<div class="contrast" role="group" aria-label="Contrast">
    ${rows.map((row) => renderContrastRow(host, row, levels, renderer))}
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
