import type { SwatchesHost } from './features.js';
import { cfg, fullColor, rec, S } from './gradient-state.js';
import { gradientContrast } from './gradient.js';
import { type TemplateResult, nothing, html } from 'lit';
import { slotList, slotValue } from './war-color-picker-gradient-slots.js';
import { WHITE, TARGET } from './war-color-picker-gradient-internals.js';

export function contrastOf(host: SwatchesHost) {
  const slots = slotList(host);
  const fgId = slots.find((s) => s.id === 'foreground')?.id ?? slots[0]?.id;
  const bgId = slots.find((s) => s.id === 'background')?.id ?? slots[1]?.id;
  const fg = slotValue(host, fgId),
    bg = slotValue(host, bgId);
  if (!fg || !bg) return undefined;
  const algorithm = cfg<'wcag2' | 'apca'>(host, 'contrastAlgorithm', 'wcag2');
  const backdrop = fullColor(host, rec(host).contrastBackdrop) ?? WHITE;
  const r = gradientContrast(fg, bg, algorithm, backdrop);
  const target =
    TARGET[algorithm][
      cfg<'AA' | 'AAA' | 'large'>(host, 'contrastTarget', 'AA')
    ];
  return { ...r, algorithm, target, passes: r.min >= target };
}

const lastContrast = new WeakMap<SwatchesHost, string>();

export function contrastBlock(host: SwatchesHost): TemplateResult | typeof nothing {
  if (!cfg(host, 'contrastCheck', false)) return nothing;
  const r = contrastOf(host);
  if (!r) return nothing;
  const unit = r.algorithm === 'apca' ? 'Lc ' : '';
  const text = `${unit}${r.min.toFixed(2)}${r.algorithm === 'apca' ? '' : ':1'}`;
  const st = S(host);
  const key = `${text}|${r.passes}`;
  if (lastContrast.get(host) !== key) {
    lastContrast.set(host, key);
    queueMicrotask(() =>
      host.event('contrastChange', {
        min: r.min,
        max: r.max,
        passes: r.passes,
      }),
    );
    window.clearTimeout(st.timer);
    st.timer = window.setTimeout(() => {
      st.contrastMsg = `Minimum contrast ${text}, ${r.passes ? 'passes' : 'fails'}`;
      host.requestUpdate();
    }, 500);
  }
  return html`<div class="gcontrast" data-contrast data-pass=${r.passes}>
    <span data-min>${text}</span>
    <span data-status>${r.passes ? '✓ Pass' : '✗ Fail'}</span>
    <span class="gsr" role="status" aria-live="polite">${st.contrastMsg}</span>
  </div>`;
}
