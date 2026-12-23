import type { WarButtonCustomSize } from '../../components/button/button-layout.js';
import { BUTTON_SIZE_TOKENS } from '../../components/button/button-layout.js';
import { parseCssLength } from './parse-css-length.js';

/** Returns the custom size vars. */
export function getCustomSizeVars(custom: WarButtonCustomSize): string[] {
  const md = BUTTON_SIZE_TOKENS.md;
  const h = parseCssLength(custom.height).value;
  const pi = parseCssLength(custom.paddingInline).value;
  const fs = parseCssLength(custom.fontSize).value;
  const is = parseCssLength(custom.iconSize).value;
  const g = parseCssLength(custom.gap).value;
  const lines = [
    `--_btn-size-height: ${h ?? md.height};`,
    `--_btn-size-padding-inline: ${pi ?? md.paddingInline};`,
    `--_btn-size-font-size: ${fs ?? md.fontSize};`,
    `--_btn-size-icon-size: ${is ?? md.iconSize};`,
    `--_btn-size-gap: ${g ?? md.gap};`,
  ];
  if (h) {
    lines.push(`--war-button-height: ${h};`);
  }
  if (pi) {
    lines.push(`--war-button-padding-inline: ${pi};`);
  }
  if (fs) {
    lines.push(`--war-button-font-size: ${fs};`);
  }
  if (is) {
    lines.push(`--war-button-icon-size: ${is};`);
  }
  if (g) {
    lines.push(`--war-button-gap: ${g};`);
  }
  return lines;
}
