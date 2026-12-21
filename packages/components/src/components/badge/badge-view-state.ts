import { STATUSES, BADGE_SIZES, NUMERIC_TEXT } from './badge-constants.js';
import { parseCustomSize } from './badge-color.js';
import { enumOr } from '../../base/variants.js';
import type { BadgeHost } from './badge-host.js';
import type { WarBadgeStatus } from './badge-types.js';

/** Look, text and state values the badge view is drawn from. */
export interface BadgeViewLook {
  status: WarBadgeStatus | undefined;
  definition: (typeof STATUSES)[WarBadgeStatus] | undefined;
  variant: string;
  custom: BadgeHost['customFill'];
  hasCustomSize: boolean;
  visible: string;
  label: string;
  replaced: boolean;
  spokenStatus: boolean;
  showIcon: boolean;
  isEmpty: boolean;
  hasParts: boolean;
  counter: string | undefined;
  delta: BadgeHost['deltaInfo'];
  suffix: string;
  isAsyncLoading: boolean;
  fullTitle: string | undefined;
  isNumeric: boolean;
  stateText: string;
}

/** Accessibility values the badge view is drawn from. */
export interface BadgeViewAccess {
  control: boolean;
  focusable: boolean;
  selfFocusable: boolean;
  valueLive: boolean;
  slotTip: boolean;
  describedby: string | undefined;
  mode: BadgeHost['textAlternative'];
  alternative: string;
  baseDescribedBy: string | undefined;
}

/** Everything the badge view needs, computed once per render. */
export interface BadgeView extends BadgeViewLook, BadgeViewAccess {}

/** Computes the look, text and state values of the badge view. */
export function computeBadgeLook(host: BadgeHost): BadgeViewLook {
  const status = host.statusName;
  const definition = status ? STATUSES[status] : undefined;
  const customSize = parseCustomSize(host.size);
  const keyword = enumOr(host.size, BADGE_SIZES, undefined);
  const visible = host.visibleText;
  const label = host.label.trim();
  const replaced = label !== '' && label.toLowerCase() !== visible.toLowerCase();
  const counter = host.counterText;
  const suffix = host.suffixText;
  const info = host.content;
  const text = host.slottedText || counter || host.text.trim() || status || '';
  const fullText = `${info.full}${suffix}`;
  return {
    status,
    definition,
    variant: definition?.tone ?? host.variant,
    custom: host.customFill,
    hasCustomSize: !keyword && customSize !== undefined,
    visible,
    label,
    replaced,
    spokenStatus: status !== undefined && !replaced && visible.toLowerCase() !== status,
    showIcon: host.icon !== '' || host.isSlottedIcon,
    isEmpty: host.isEmpty,
    hasParts: !host.lazyParts || host.isPartsReady,
    counter,
    delta: host.deltaInfo,
    suffix,
    isAsyncLoading: host.isAsync && host.asyncStatus === 'loading',
    fullTitle: host.value == null && info.display !== '' && fullText !== info.display ? fullText : undefined,
    isNumeric: NUMERIC_TEXT.test(text),
    stateText: [host.selected ? 'selected' : '', host.disabled ? 'disabled' : ''].filter(Boolean).join(', '),
  };
}

/** Computes the accessibility values of the badge view. */
export function computeBadgeAccess(host: BadgeHost, counter: string | undefined): BadgeViewAccess {
  const focusable = host.focusable;
  const selfFocusable = host.selfFocusable;
  const slotTip = host.isSlottedTooltip && !focusable;
  const mode = host.textAlternative;
  const details = host.getDetails().join('; ');
  const alternative = mode === 'hidden' ? '' : mode === 'visible' ? host.describe() : details;
  const tipIds = [alternative ? 'description' : '', selfFocusable || slotTip ? 'tooltip' : ''];
  return {
    control: host.isControl,
    focusable,
    selfFocusable,
    valueLive: host.live && counter !== undefined,
    slotTip,
    describedby: focusable || slotTip ? 'tooltip' : undefined,
    mode,
    alternative,
    baseDescribedBy: tipIds.filter(Boolean).join(' ') || undefined,
  };
}

/** Computes every value of the badge view. */
export function computeBadgeView(host: BadgeHost): BadgeView {
  const look = computeBadgeLook(host);
  return { ...look, ...computeBadgeAccess(host, look.counter) };
}
