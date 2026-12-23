import type { WarButton } from '../../components/button/war-button.js';
import { getUnknownBreakpointKeys } from '../../components/button/button-layout.js';
import { emitDevWarning } from '../../components/button/button-host.js';

/** Warns once about each unknown breakpoint key of a map. */
export function emitBreakpointKeyWarnings(
  host: WarButton,
  prop: string,
  value: unknown,
): void {
  for (const key of getUnknownBreakpointKeys(value))
    emitDevWarning(
      host,
      {
        code: 'invalid-breakpoint-key',
        prop,
        value: key,
        suggestion: 'base | sm | md | lg | xl',
        message:
          prop === 'size'
            ? `unknown breakpoint key "${key}" in size map; expected base, sm, md, lg, or xl.`
            : `unknown breakpoint key "${key}" in ${prop} map.`,
      },
      `bp:${prop}:${key}`,
    );
}
