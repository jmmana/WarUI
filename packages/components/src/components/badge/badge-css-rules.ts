import { WAR_APPEARANCES, WAR_TONES, type WarAppearance } from '../../base/variants.js';

/** Renders the tone and appearance CSS rules of the badge. */
export function renderToneRules(): string {
  const color = (name: string): string => `var(--war-color-${name})`;
  const rules: string[] = [];
  for (const tone of WAR_TONES) {
    const values: Record<WarAppearance, [string, string, string]> = {
      filled: [color(tone), color(`on-${tone}`), color(tone)],
      outlined: [color('surface'), color(tone), color(tone)],
      soft: [
        color(`${tone}-container`),
        color(`on-${tone}-container`),
        color(`${tone}-container`),
      ],
    };
    for (const kind of WAR_APPEARANCES) {
      const [fill, text, stroke] = values[kind];
      rules.push(
        `[part='base'][data-variant='${tone}'][data-appearance='${kind}'] { --war-badge-fill: ${fill}; --war-badge-text: ${text}; --war-badge-stroke: ${stroke}; }`,
      );
    }
  }
  return rules.join('\n');
}

/**
 * Forced-colours rules with system colours only: borders, focus and the
 * tooltip stay visible, and the status glyph (not colour) tells states apart.
 */
export function renderForcedRules(prefix: string): string {
  return `
    ${prefix}[part='base'] {
      border-color: currentColor;
      background: Canvas;
      color: CanvasText;
      forced-color-adjust: none;
    }
    ${prefix}[part='base'][data-appearance='outlined'] {
      border-style: dashed;
    }
    ${prefix}[part='base'][data-ring] {
      outline: calc(var(--war-border-width) * 2) solid Canvas;
    }
    ${prefix}[part='base']:focus-visible {
      outline: calc(var(--war-border-width) * 2) solid Highlight;
      outline-offset: 2px;
    }
    ${prefix}[part='tooltip-content'] {
      border-color: CanvasText;
      background: Canvas;
      color: CanvasText;
      box-shadow: none;
    }
  `;
}
