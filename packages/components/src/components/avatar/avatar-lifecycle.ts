import type { PropertyValues } from 'lit';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { clamp, enumOr } from '../../base/variants.js';
import { computeChanges, createSnapshot, updateAnnouncementQueue } from './avatar-announcements.js';
import {
  ANNOUNCE_LEVELS,
  AVATAR_CASES,
  AVATAR_CORNERS,
  AVATAR_FITS,
  AVATAR_PADDINGS,
  AVATAR_RINGS,
  AVATAR_SHAPES,
  AVATAR_SIZES,
  DEFAULT_BADGE_MAX,
  DEFAULT_TOOLTIP_DELAY,
  MAX_BADGE_MAX,
  MAX_ELEVATION,
  MAX_PLACEHOLDER_DELAY,
  MAX_TOOLTIP_DELAY,
  MOTIONS,
  PRESENCE_NAMES,
  ROLE_MARK_NAMES,
  STATUS_NAMES,
  TEXT_ALTERNATIVES,
} from './avatar-constants.js';
import { computeTeamTiles } from './avatar-helpers.js';
import type { AvatarHost } from './avatar-host.js';
import { parseCustomSize } from './avatar-layout.js';
import { AVATAR_COLOR_SCALES, AVATAR_DENSITIES, AVATAR_THEMES } from './avatar-theme.js';
import type { WarAvatarStatusChangeDetail } from './avatar-types.js';
import type { WarAvatar } from './war-avatar.js';
import { syncStates, syncTheme } from './avatar-appearance.js';
import { applySpriteMove, closeTimer, emitPendingEvents, loadSource } from './avatar-image-source.js';
import { getFallbackKind } from './avatar-initials.js';
import { closeTip } from './avatar-tooltip.js';

/** Executes updated for WarAvatar. */
export function updated(host: AvatarHost, changed: PropertyValues): void {
  syncTheme(host);
  host.renderCount += 1;
  if (host.testId) host.setAttribute('data-testid', host.testId);
  else host.removeAttribute('data-testid');
  emitRenderPerf(host);
  syncLocaleChange(changed, host);
  syncPlaceholderTimer(changed, host);
  const kind = getFallbackKind(host);
  if (kind !== host.lastFallback) {
    host.lastFallback = kind;
    if (kind) host.pending.push(['fallback', { kind }]);
  }
  syncStates(host);
  if (host.phase !== host.lastStatus) {
    host.pending.push([
      'status-change',
      {
        state: host.phase,
        previous: host.lastStatus,
      } satisfies WarAvatarStatusChangeDetail,
    ]);
    host.lastStatus = host.phase;
  }
  emitPendingEvents(host);
  emitMissingImageNameWarning(host);
  emitMissingInteractiveNameWarning(changed, host);
  if (!host.tipText) closeTip(host);
  const current = createSnapshot(host);
  host.described ??= current;
  if (!host.announced) host.announced = current;
  else if (computeChanges(host, host.announced, current).length)
    updateAnnouncementQueue(host);
}

/** Emits the render performance measurement of the avatar. */
function emitRenderPerf(host: AvatarHost) {
  if (host.perf) {
    const duration = Math.max(0, host.getNow() - host.renderStartedAt);
    const budget = clamp(Number(host.renderBudget), 0.1, 1000, 16.7);
    host.emit('perf', { duration, budget, withinBudget: duration <= budget, renderCount: host.renderCount });
  }
}

/** Refreshes the locale and announces a locale change. */
function syncLocaleChange(changed: PropertyValues, host: AvatarHost) {
  if (changed.has('locale') || changed.has('lang')) {
    host.i18n.refresh();
    const locale = host.locale || host.i18n.locale;
    if (locale !== host.lastLocale) {
      const previous = host.lastLocale;
      host.lastLocale = locale;
      host.emit('locale-change', { locale, previous });
      host.announce(host.formatMessage('avatarLocaleChanged', { language: locale }));
    }
  }
}

/** Restarts the placeholder delay timer and mirrors the loading state on the host. */
function syncPlaceholderTimer(changed: PropertyValues, host: AvatarHost) {
  if (changed.has('phase') ||
    changed.has('placeholderDelay') ||
    host.isTimerDirty) {
    host.isTimerDirty = false;
    closeTimer(host);
    host.isPlaceholderShown = false;
    if (host.phase === 'loading') {
      const delay = clamp(host.placeholderDelay, 0, MAX_PLACEHOLDER_DELAY, 0);
      if (delay === 0) host.isPlaceholderShown = true;
      else {
        host.timer = setTimeout(() => {
          host.timer = undefined;
          host.isPlaceholderShown = true;
        }, delay);
      }
    }
    host.toggleAttribute('loading', host.phase === 'loading');
    host.setAttribute('data-state', host.phase);
  }
}

/** Warns in development when an avatar image has no alt text or name. */
function emitMissingImageNameWarning(host: AvatarHost) {
  if (!host.isWarned &&
    (host.src || host.srcset) &&
    !host.accessibleName &&
    !host.rowMode &&
    ((host.constructor as unknown as typeof WarAvatar).development || isDevMode())) {
    host.isWarned = true;
    devWarn(
      'war-avatar',
      'has an image but no alt or name; it is treated as decorative.',
      true
    );
  }
}

/** Warns in development when an interactive avatar has no accessible name. */
function emitMissingInteractiveNameWarning(changed: PropertyValues, host: AvatarHost) {
  if ((changed.has('interactive') ||
    changed.has('selectable') ||
    changed.has('href')) &&
    host.interaction !== 'static' &&
    !host.accessibleName) {
    devWarn(
      'war-avatar',
      'an interactive avatar needs a name as its accessible name.',
      (host.constructor as unknown as typeof WarAvatar).development || isDevMode()
    );
  }
}

/** Executes now for WarAvatar. */
export function getNow(host: AvatarHost): number {
  return host.testClock?.() ?? host.ownerDocument?.defaultView?.performance.now() ?? 0;
}

/** Executes willUpdate for WarAvatar. */
export function willUpdate(host: AvatarHost, changed: PropertyValues): void {
  host.renderStartedAt = host.getNow();
  applyAppearanceDefaults(changed, host);
  applyContentDefaults(changed, host);
  const hard =
    changed.has('src') ||
    changed.has('srcset') ||
    changed.has('identity') ||
    changed.has('resolver') ||
    changed.has('attempt') ||
    changed.has('sprite') ||
    changed.has('anonymous') ||
    changed.has('members') ||
    !host.hasUpdated;
  if (hard || (changed.has('index') && !applySpriteMove(host))) loadSource(host);
  syncRoleAttributes(host);
}

/** Coerces the theme, density, size and ring properties to their valid values. */
function applyAppearanceDefaults(changed: PropertyValues, host: AvatarHost) {
  if (changed.has('theme')) host.theme = enumOr(host.theme, AVATAR_THEMES, 'auto');
  if (changed.has('density') && host.density !== undefined)
    host.density = enumOr(host.density, AVATAR_DENSITIES, undefined);
  if (changed.has('colorScale'))
    host.colorScale = enumOr(host.colorScale, AVATAR_COLOR_SCALES, 'accessible');
  if (changed.has('fontScale'))
    host.fontScale = enumOr(host.fontScale, ['sm', 'md', 'lg'] as const, 'md');
  if (changed.has('members') || !host.hasUpdated) {
    host.tiles = computeTeamTiles(host.members);
    host.failedTiles = new Set();
  }
  if (changed.has('size')) {
    const keyword = enumOr(host.size, AVATAR_SIZES, undefined);
    const custom = keyword ? undefined : parseCustomSize(host.size);
    if (keyword) host.size = keyword;
    else if (custom === undefined) host.size = 'md';
    if (custom !== undefined) {
      host.style.setProperty('--war-avatar-size', `${custom}px`);
      host.isCustomSized = true;
    } else if (host.isCustomSized) {
      host.style.removeProperty('--war-avatar-size');
      host.isCustomSized = false;
    }
  }
  if (changed.has('ring') && host.ring !== undefined)
    host.ring = enumOr(host.ring, AVATAR_RINGS, undefined);
  if (changed.has('status') && host.status !== undefined) {
    const status = enumOr(host.status, PRESENCE_NAMES, undefined);
    if (status === undefined)
      devWarn(
        'war-avatar',
        `unknown status "${String(host.status)}" ignored.`,
        (host.constructor as unknown as typeof WarAvatar).development || isDevMode()
      );
    host.status = status;
  }
}

/** Coerces the status, tooltip, text alternative and motion properties to their valid values. */
function applyContentDefaults(changed: PropertyValues, host: AvatarHost) {
  if (changed.has('statusPosition'))
    host.statusPosition = enumOr(
      host.statusPosition,
      AVATAR_CORNERS,
      'bottom-end'
    );
  if (changed.has('initialsCase'))
    host.initialsCase = enumOr(host.initialsCase, AVATAR_CASES, 'upper');
  if (changed.has('elevation'))
    host.elevation = Math.round(
      clamp(Number(host.elevation), 0, MAX_ELEVATION, 0)
    );
  if (changed.has('badgeMax'))
    host.badgeMax = Math.round(
      clamp(Number(host.badgeMax), 1, MAX_BADGE_MAX, DEFAULT_BADGE_MAX)
    );
  if (changed.has('fit')) host.fit = enumOr(host.fit, AVATAR_FITS, 'cover');
  if (changed.has('padding') && host.padding !== undefined)
    host.padding = enumOr(host.padding, AVATAR_PADDINGS, undefined);
  if (changed.has('mark') && host.mark !== undefined)
    host.mark = enumOr(host.mark, ROLE_MARK_NAMES, undefined);
  if (changed.has('shape'))
    host.shape = enumOr(host.shape, AVATAR_SHAPES, 'circle');
  if (changed.has('tooltipDelay'))
    host.tooltipDelay = clamp(
      host.tooltipDelay,
      0,
      MAX_TOOLTIP_DELAY,
      DEFAULT_TOOLTIP_DELAY
    );
  if (changed.has('selected')) host.selected = Boolean(host.selected);
  if (changed.has('status') && host.status !== undefined)
    host.status = enumOr(host.status, STATUS_NAMES, undefined);
  if (changed.has('textAlternative'))
    host.textAlternative = enumOr(
      host.textAlternative,
      TEXT_ALTERNATIVES,
      'sr-only'
    );
  if (changed.has('announceLevel'))
    host.announceLevel = enumOr(host.announceLevel, ANNOUNCE_LEVELS, 'brief');
  if (changed.has('motion'))
    host.motion = enumOr(host.motion, MOTIONS, 'auto');
}

/** Sets the role, tabindex and aria attributes of the avatar host from its interaction mode. */
function syncRoleAttributes(host: AvatarHost) {
  const label = host.accessibleName;
  const row = host.rowMode;
  host.toggleAttribute('data-row', row);
  host.removeAttribute('aria-description');
  if (host.hostRoleExternal) {
    // A parent (for example a group) owns the host role; the inner frame
    // carries the image role and the name instead.
  } else if (host.focusableStatic) {
    // The focusable inner element carries the role, the name and the description.
    host.removeAttribute('role');
    host.removeAttribute('aria-label');
    host.removeAttribute('aria-hidden');
  } else if (host.decorative && host.interaction === 'static') {
    host.removeAttribute('role');
    host.removeAttribute('aria-label');
    host.setAttribute('aria-hidden', 'true');
  } else if (host.interaction !== 'static') {
    // Links and buttons carry their own role and name on the inner element.
    host.removeAttribute('role');
    host.removeAttribute('aria-label');
    host.removeAttribute('aria-hidden');
  } else if (row) {
    host.removeAttribute('role');
    host.removeAttribute('aria-label');
    host.removeAttribute('aria-hidden');
  } else if (label) {
    host.setAttribute('role', 'img');
    host.setAttribute('aria-label', label);
    host.removeAttribute('aria-hidden');
    if (host.textAlternative !== 'hidden')
      host.setAttribute('aria-description', host.describe());
  } else {
    host.removeAttribute('role');
    host.removeAttribute('aria-label');
    host.setAttribute('aria-hidden', 'true');
  }
}
