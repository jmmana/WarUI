/**
 * Modal theming, brand, palette, density and writing-mode feature.
 * Roadmap IDs: MODA-A08-F02, MODA-A08-F06, MODA-A08-F07, MODA-A08-F08, MODA-A08-F09, MODA-A09-F12.
 */
import { palettes } from '@warlockcode/warui-themes';
import { css } from 'lit';
import type { WarModal } from '../war-modal.js';
import { applyModalBrand } from '../modal-brand.js';
import type { ModalInternals } from './internals.js';

export const styles = css`
  dialog[data-density='compact'] {
    --war-modal-padding: var(--war-space-sm);
    --war-modal-target: 1.75rem;
  }
  dialog[data-density='comfortable'] {
    --war-modal-padding: calc(var(--war-space-md) * 1.5);
    --war-modal-target: 2.75rem;
  }
  :host([theme='high-contrast']) dialog {
    background: Canvas;
    color: CanvasText;
    border: 3px solid CanvasText;
  }
  :host([theme='high-contrast']) :is(p, .hint) {
    color: CanvasText;
  }
`;

export function applyBrand(host: WarModal): void {
  try {
    if (host.brand) applyModalBrand(host, { color: host.brand });
  } catch (error) {
    (host as unknown as ModalInternals).emit('error', { error });
  }
}

export function paletteVars(host: WarModal): [string, string][] {
  if (!host.palette) return [];
  const key =
    host.palette === 'categorical'
      ? 'okabe-ito'
      : host.palette === 'diverging'
        ? 'orange-blue'
        : 'blues';
  return palettes[key].colors.map((color, index) => [
    `--war-palette-${index + 1}`,
    color,
  ]);
}
