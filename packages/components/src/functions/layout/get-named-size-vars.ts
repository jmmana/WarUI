import type { WarButtonNamedSize } from '../../components/button/button-layout.js';
import { BUTTON_SIZE_TOKENS } from '../../components/button/button-layout.js';

/** Returns the named size vars. */
export function getNamedSizeVars(size: WarButtonNamedSize): string[] {
  const tok = BUTTON_SIZE_TOKENS[size];
  return [
    `--_btn-size-height: ${tok.height};`,
    `--_btn-size-padding-inline: ${tok.paddingInline};`,
    `--_btn-size-font-size: ${tok.fontSize};`,
    `--_btn-size-icon-size: ${tok.iconSize};`,
    `--_btn-size-gap: ${tok.gap};`,
  ];
}
