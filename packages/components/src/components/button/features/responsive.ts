/**
 * Responsive layout: the breakpoint rules of size, density, shape, full width,
 * content alignment and overflow maps, against the viewport or a container
 * (`responsive`, `container-name`). Loaded by a breakpoint map.
 */
import { renderStyleElement } from '../../../base/style-element.js';
import { html, nothing } from 'lit';
import type { WarFeatureController } from '../../../base/features.js';
import { enumOr } from '../../../base/variants.js';
import { emitDevWarning, getButtonRuntime, applyEnumFallback } from '../button-host.js';
import {
  BUTTON_BREAKPOINT_KEYS,
  BUTTON_CONTENT_ALIGNS,
  BUTTON_DENSITIES,
  BUTTON_OVERFLOWS,
  BUTTON_RESPONSIVE_MODES,
  BUTTON_SHAPES,
  renderResponsiveCss,
  getContainerAncestor,
  isBreakpointMap,
  resolveBreakpointSeries,
  type ResponsiveRuleInput,
  type WarButtonBreakpointKey,
} from '../button-layout.js';
import { getLayoutValue, parseButtonSize } from '../button-layout-rules.js';
import type { WarButton } from '../war-button.js';

const LAYOUT: [
  keyof ResponsiveRuleInput & Parameters<typeof getLayoutValue>[1],
  unknown,
  (value: unknown) => unknown,
][] = [
  ['size', 'md', parseButtonSize],
  ['density', 'comfortable', (value) => enumOr(value, BUTTON_DENSITIES, undefined)],
  ['shape', 'default', (value) => enumOr(value, BUTTON_SHAPES, undefined)],
  ['fullWidth', false, (value) => (typeof value === 'boolean' ? value : undefined)],
  ['contentAlign', 'center', (value) => enumOr(value, BUTTON_CONTENT_ALIGNS, undefined)],
  ['overflow', 'visible', (value) => enumOr(value, BUTTON_OVERFLOWS, undefined)],
];

/** True when an ancestor container exists for `responsive="container"`; warns when not. */
export function hasContainer(host: WarButton): boolean {
  if (host.responsive !== 'container') return false;
  // A server has no ancestors to look at: keep the author's container rules, so the
  // first picture matches the browser's when the container is there.
  if (typeof ShadowRoot === 'undefined') return true;
  const found = Boolean(getContainerAncestor(host, host.containerName));
  if (!found && host.isConnected)
    emitDevWarning(
      host,
      {
        code: 'missing-container-ancestor',
        prop: 'responsive',
        value: 'container',
        suggestion: 'add container-type: inline-size to an ancestor',
        message:
          'responsive="container" found no ancestor with container-type: inline-size; falling back to viewport breakpoints.',
      },
      `no-container:${host.containerName ?? ''}`,
    );
  return found;
}

/** Renders the breakpoint rules while a layout prop holds a breakpoint map. */
export function render(host: WarButton): unknown {
  const values = LAYOUT.map(([prop]) => getLayoutValue(host, prop));
  if (!values.some(isBreakpointMap)) return nothing;
  const runtime = getButtonRuntime(host);
  const series = LAYOUT.map(([, fallback, normalize], index) =>
    resolveBreakpointSeries(values[index], fallback, normalize),
  );
  const rules = {} as Record<WarButtonBreakpointKey, ResponsiveRuleInput>;
  for (const key of BUTTON_BREAKPOINT_KEYS) {
    const rule = Object.fromEntries(
      LAYOUT.map(([prop], index) => [prop, series[index]![key]]),
    ) as unknown as ResponsiveRuleInput;
    if (rule.shape === 'circle' && rule.fullWidth)
      emitDevWarning(
        host,
        {
          code: 'circle-with-full-width',
          prop: 'fullWidth',
          value: 'true',
          suggestion: 'pill',
          message: `fullWidth is ignored when shape="circle" (breakpoint ${key}).`,
        },
        `circle-fw:${key}`,
      );
    rules[key] = { ...rule, hasEndSlot: Boolean(runtime.hasEndSlot) };
  }
  const provider = runtime.provider;
  return html`${renderStyleElement(
    renderResponsiveCss(
      rules,
      host.responsive,
      provider?.breakpoints ?? {},
      provider?.containerBreakpoints ?? {},
      host.containerName,
      hasContainer(host),
    ),
  )}`;
}

/** Repairs an unknown `responsive` mode. */
export function createController(host: WarButton): WarFeatureController {
  return {
    willUpdate(changed) {
      applyEnumFallback(host, changed, 'responsive', BUTTON_RESPONSIVE_MODES, 'viewport');
    },
  };
}
