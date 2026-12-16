import type { TemplateResult } from 'lit';
import { html, nothing } from 'lit';
import { BUTTON_INTENT_ICONS, DIRECTIONAL_ICONS, NAMED_START_ICONS } from '../../components/button/button-icons.js';
import { renderSvgPath } from './render-svg-path.js';
import type { BuiltinButtonIntent } from '../../components/button/button-colors.js';

/** Renders the button start graphic. */
export function renderButtonStartGraphic(
  startIcon: string | undefined,
  intentIcon: boolean,
  resolvedIntent: string,
): TemplateResult | typeof nothing {
  const custom = typeof startIcon === 'string' ? startIcon.trim() : '';
  if (custom) {
    const path = NAMED_START_ICONS.get(custom);
    const directional = DIRECTIONAL_ICONS.has(custom);
    return path
      ? renderSvgPath(path, directional)
      : html`<span part="intent-icon" aria-hidden="true">${custom}</span>`;
  }
  if (!intentIcon) return nothing;
  const path = Object.hasOwn(BUTTON_INTENT_ICONS, resolvedIntent)
    ? BUTTON_INTENT_ICONS[resolvedIntent as BuiltinButtonIntent]
    : undefined;
  return path ? renderSvgPath(path) : nothing;
}
