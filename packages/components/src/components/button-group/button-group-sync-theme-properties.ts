import type { ButtonGroupHost } from './button-group-host.js';
import type { PropertyValues } from 'lit';
import type { WarButtonGroup } from './war-button-group.js';
import { enumOr, WAR_APPEARANCES, clamp } from '../../base/variants.js';
import {
  RESPONSIVE,
  OVERFLOWS,
  SEPARATORS,
  STICKY,
  BADGE_POSITIONS,
  PALETTES,
} from './button-group-constants.js';
import { CONTENT_OVERFLOWS, CONFIRM_MODES } from './group-behaviour.js';
import {
  BUTTON_GROUP_THEMES,
  BUTTON_GROUP_DENSITIES,
} from './button-group-theming.js';
import {
  BUTTON_GROUP_BIDI,
  BUTTON_GROUP_WRITING_MODES,
  BUTTON_GROUP_UNIT_SYSTEMS,
} from './button-group-i18n.js';
import { type Message, validateMessage } from '@warlockcode/warui-core/i18n/catalog';
import {
  ANNOUNCE_LEVELS,
  TEXT_ALTERNATIVES,
  MOTIONS,
} from './button-group-a11y.js';

/** Normalizes the theme, locale and text properties after a change. */
export function syncThemeProperties(
  host: ButtonGroupHost,
  changed: PropertyValues<WarButtonGroup>,
): void {
  handleHasForSyncThemeProperties(changed, host);
  if (changed.has('theme') && host.theme !== undefined) {
    host.theme = enumOr(host.theme, BUTTON_GROUP_THEMES, 'auto');
  }
  if (changed.has('density') && host.density !== undefined) {
    host.density = enumOr(host.density, BUTTON_GROUP_DENSITIES, undefined);
  }
  if (changed.has('palette') && host.palette !== undefined) {
    host.palette = enumOr(host.palette, PALETTES, undefined);
  }
  if (changed.has('fontScale')) {
    host.fontScale = clamp(Number(host.fontScale), 0.5, 3, 1);
  }
  handleHasOfSyncThemePropertiesEarly(changed, host);
  if (changed.has('motion')) {
    host.motion = enumOr(host.motion, MOTIONS, 'auto');
  }
}

/** Handles has of sync theme properties early for syncThemeProperties. */
function handleHasOfSyncThemePropertiesEarly(changed: PropertyValues<WarButtonGroup>, host: ButtonGroupHost) {
  if (changed.has('bidi')) {
    host.bidi = enumOr(host.bidi, BUTTON_GROUP_BIDI, 'isolate');
    host.isolate = host.bidi !== 'none';
  } else if (changed.has('isolate')) {
    if (host.isolate === false) host.bidi = 'none';
    else if (host.bidi === 'none') host.bidi = 'isolate';
  }
  if (changed.has('writingMode')) {
    host.writingMode = enumOr(
      host.writingMode,
      BUTTON_GROUP_WRITING_MODES,
      'horizontal-tb'
    );
  }
  if (changed.has('unitSystem') && host.unitSystem !== undefined) {
    host.unitSystem = enumOr(
      host.unitSystem,
      BUTTON_GROUP_UNIT_SYSTEMS,
      undefined
    );
  }
  if (changed.has('lineHeight')) {
    const lh = host.lineHeight?.trim();
    if (lh) host.style?.setProperty('--war-button-group-line-height', lh);
    else host.style?.removeProperty('--war-button-group-line-height');
  }
  if (changed.has('messages')) {
    const valid: Record<string, Message> = {};
    for (const [key, value] of Object.entries(host.messages ?? {})) {
      if (validateMessage(value).length === 0) valid[key] = value as Message;
    }
    host.catalog = valid;
  }
  if (typeof host.label !== 'string') host.label = '';
  if (changed.has('announceLevel')) {
    host.announceLevel = enumOr(host.announceLevel, ANNOUNCE_LEVELS, 'normal');
  }
  if (changed.has('textAlternative')) {
    host.textAlternative = enumOr(
      host.textAlternative,
      TEXT_ALTERNATIVES,
      'hidden'
    );
  }
}

/** Handles has for sync theme properties for syncThemeProperties. */
function handleHasForSyncThemeProperties(changed: PropertyValues<WarButtonGroup>, host: ButtonGroupHost) {
  if (changed.has('appearance')) {
    host.appearance = enumOr(host.appearance, WAR_APPEARANCES, undefined);
  }
  if (changed.has('responsive')) {
    host.responsive = enumOr(host.responsive, RESPONSIVE, 'none');
    if (host.responsive === 'none') host.narrow = false;
    host.lastObservedSize = undefined;
  }
  if (changed.has('overflow')) {
    host.overflow = enumOr(host.overflow, OVERFLOWS, 'none');
  }
  if (changed.has('separator')) {
    host.separator = enumOr(host.separator, SEPARATORS, 'none');
  }
  if (changed.has('sticky')) host.sticky = enumOr(host.sticky, STICKY, 'none');
  if (changed.has('breakpoint')) {
    host.breakpoint = clamp(Number(host.breakpoint), 0, 10000, 480);
  }
  if (changed.has('stickyOffset')) {
    host.stickyOffset = clamp(Number(host.stickyOffset), 0, 10000, 0);
    if (!host.nonce) {
      host.style?.setProperty(
        '--war-button-group-offset',
        `${host.stickyOffset}px`
      );
    }
  }
  if (changed.has('badgePosition')) {
    host.badgePosition = enumOr(host.badgePosition, BADGE_POSITIONS, 'end');
  }
  if (changed.has('labelOverflow')) {
    host.labelOverflow = enumOr(host.labelOverflow, CONTENT_OVERFLOWS, 'none');
  }
  if (changed.has('confirmMode')) {
    host.confirmMode = enumOr(host.confirmMode, CONFIRM_MODES, 'inline');
  }
  if (changed.has('tooltipDelay'))
    host.tooltipDelay = clamp(Number(host.tooltipDelay), 0, 10000, 500);
  if (changed.has('undoDuration'))
    host.undoDuration = clamp(Number(host.undoDuration), 500, 60000, 5000);
  if (changed.has('actionTimeout'))
    host.actionTimeout = clamp(Number(host.actionTimeout), 0, 600000, 0);
  if (changed.has('badgeMax'))
    host.badgeMax = clamp(Number(host.badgeMax), 1, 9999, 99);
}
