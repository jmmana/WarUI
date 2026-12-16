import type { ResponsiveRuleInput, WarButtonBreakpointKey, WarButtonBreakpoints, WarButtonResponsiveMode } from '../../components/button/button-layout.js';
import { DEFAULT_BUTTON_BREAKPOINTS } from '../../components/button/button-layout.js';
import { renderBreakpointBlock } from './render-breakpoint-block.js';

/** Renders the responsive css. */
export function renderResponsiveCss(
  series: Readonly<Record<WarButtonBreakpointKey, ResponsiveRuleInput>>,
  mode: WarButtonResponsiveMode,
  breakpoints: WarButtonBreakpoints,
  containerBreakpoints: WarButtonBreakpoints,
  containerName: string | undefined,
  hasContainerAncestor: boolean,
): string {
  const useContainer = mode === 'container' && hasContainerAncestor;
  const bpSource = useContainer ? containerBreakpoints : breakpoints;
  const resolvedBp: Required<WarButtonBreakpoints> = {
    sm: bpSource.sm ?? DEFAULT_BUTTON_BREAKPOINTS.sm,
    md: bpSource.md ?? DEFAULT_BUTTON_BREAKPOINTS.md,
    lg: bpSource.lg ?? DEFAULT_BUTTON_BREAKPOINTS.lg,
    xl: bpSource.xl ?? DEFAULT_BUTTON_BREAKPOINTS.xl,
  };

  const parts: string[] = [renderBreakpointBlock(series.base)];
  const steps: readonly Exclude<WarButtonBreakpointKey, 'base'>[] = [
    'sm',
    'md',
    'lg',
    'xl',
  ];

  if (useContainer) {
    const safeName = containerName?.trim()
      ? `${containerName.trim().replace(/[^\w-]/g, '')} `
      : '';
    const containerRules = steps
      .map(
        (key) =>
          `@container ${safeName}(min-width: ${resolvedBp[key]}px) {\n  ${renderBreakpointBlock(series[key])}\n}`,
      )
      .join('\n');
    const mediaFallback = steps
      .map(
        (key) =>
          `@media (min-width: ${resolvedBp[key]}px) {\n  ${renderBreakpointBlock(series[key])}\n}`,
      )
      .join('\n');
    parts.push(`@supports (container-type: inline-size) {\n${containerRules}\n}`);
    parts.push(`@supports not (container-type: inline-size) {\n${mediaFallback}\n}`);
  } else {
    for (const key of steps) {
      parts.push(
        `@media (min-width: ${resolvedBp[key]}px) {\n  ${renderBreakpointBlock(series[key])}\n}`,
      );
    }
  }

  return parts.join('\n');
}
