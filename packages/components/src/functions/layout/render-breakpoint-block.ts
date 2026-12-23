import type { ResponsiveRuleInput } from '../../components/button/button-layout.js';
import { BUTTON_DENSITY_DELTAS } from '../../components/button/button-layout.js';
import { getNamedSizeVars } from './get-named-size-vars.js';
import { getCustomSizeVars } from './get-custom-size-vars.js';

/** Renders the breakpoint block. */
export function renderBreakpointBlock(input: ResponsiveRuleInput): string {
  const densityDelta = BUTTON_DENSITY_DELTAS[input.density];
  const isCircle = input.shape === 'circle';
  const effectiveFullWidth = input.fullWidth && !isCircle;

  const sizeLines =
    typeof input.size === 'string'
      ? getNamedSizeVars(input.size)
      : getCustomSizeVars(input.size);

  let radiusLine = 'border-radius: var(--war-button-radius, var(--war-radius-md));';
  if (input.shape === 'square') radiusLine = 'border-radius: 0;';
  else if (input.shape === 'rounded')
    radiusLine =
      'border-radius: var(--war-button-radius-rounded, var(--war-radius-lg, 0.75rem));';
  else if (input.shape === 'pill') {
    radiusLine =
      input.overflow === 'wrap'
        ? 'border-radius: calc(var(--war-button-height, var(--_btn-size-height, 2.25rem)) / 2);'
        : 'border-radius: var(--war-radius-full, 9999px);';
  } else if (input.shape === 'circle') {
    radiusLine = 'border-radius: var(--war-radius-full, 9999px);';
  }

  const justify =
    input.contentAlign === 'start' || input.contentAlign === 'space-between'
      ? 'flex-start'
      : input.contentAlign === 'end'
        ? 'flex-end'
        : 'center';

  let labelRules = '';
  if (input.overflow === 'ellipsis') {
    labelRules =
      "[part='label'] { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }";
  } else if (input.overflow === 'clip') {
    labelRules =
      "[part='label'] { min-inline-size: 0; overflow: hidden; text-overflow: clip; white-space: nowrap; }";
  } else if (input.overflow === 'wrap') {
    labelRules =
      "[part='label'] { white-space: normal; overflow-wrap: anywhere; overflow: visible; text-overflow: clip; }";
  } else {
    labelRules =
      "[part='label'] { white-space: var(--war-button-label-white-space, normal); overflow: var(--war-button-label-overflow, visible); text-overflow: var(--war-button-label-text-overflow, clip); }";
  }

  const circleLabelRule = isCircle
    ? "[part='label'] { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; white-space: nowrap; clip-path: inset(50%); }"
    : '';

  const endRule =
    input.contentAlign === 'space-between' && input.hasEndSlot && !isCircle
      ? "[part='end'] { display: inline-flex; align-items: center; margin-inline-start: auto; flex-shrink: 0; }"
      : "[part='end'] { display: contents; margin-inline-start: 0; }";

  const hostRules = effectiveFullWidth
    ? ':host { display: block; inline-size: 100%; }'
    : isCircle
      ? ':host { display: inline-block; inline-size: auto; flex-shrink: 0; place-self: center; }'
      : ':host { display: inline-block; inline-size: auto; }';

  const circleBoxLines = isCircle
    ? [
        'inline-size: calc(var(--war-button-height, var(--_btn-size-height, var(--war-control-block-size))) + var(--_btn-density-height-delta, 0rem));',
        'block-size: calc(var(--war-button-height, var(--_btn-size-height, var(--war-control-block-size))) + var(--_btn-density-height-delta, 0rem));',
        'min-inline-size: 0;',
        'padding-inline: 0;',
        'padding-block: 0;',
        'flex-shrink: 0;',
        'justify-content: center;',
      ]
    : [
        effectiveFullWidth ? 'inline-size: 100%;' : 'inline-size: auto;',
        `justify-content: ${justify};`,
      ];

  const baseRules = `[part='base']:not([data-variant='link']) {
    ${sizeLines.join('\n    ')}
    --_btn-density-height-delta: ${densityDelta.heightDelta};
    --_btn-density-gap-delta: ${densityDelta.gapDelta};
    --war-button-density-scale: ${densityDelta.scale};
    padding-block: var(--war-button-padding-block, ${densityDelta.paddingBlock});
    ${radiusLine}
    ${circleBoxLines.join('\n    ')}
  }`;

  return [hostRules, baseRules, labelRules, circleLabelRule, endRule]
    .filter(Boolean)
    .join('\n  ');
}
