import { type PropertyValues } from 'lit';
import { validateMessage, type Message } from '@warlockcode/warui-core/i18n/catalog';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { parseChipColor } from './chip-color.js';
import { CHIP_UNIT_SYSTEMS, CHIP_WRITING_MODES } from './chip-i18n.js';
import {
  CHIP_RESIZE_MODES,
  CHIP_SAMPLING_METHODS,
  isInvalidChipCount,
} from './chip-reliability.js';
import { WAR_APPEARANCES, WAR_TONES, enumOr } from '../../base/variants.js';
import {
  CHIP_VARIANTS,
  CHIP_SIZES,
  CHIP_SHAPES,
  CHIP_THEMES,
  CHIP_DENSITIES,
  STATUS_NAMES,
  ANNOUNCE_LEVELS,
  TEXT_ALTERNATIVES,
  MOTIONS,
  CHIP_BIDI,
  DEFAULT_REMOVE_KEYS,
} from './chip-constants.js';

import { emitChipWarning } from './chip-runtime.js';

import { syncChipScope } from './chip-state.js';

import { syncChipTooltip } from './chip-tooltip.js';
import { handleChipCode } from './chip-code.js';
import { toggleChipMenu } from './chip-menu.js';
import { hasChipSlottedMenu } from './chip-lifecycle.js';
import type { WarChipHost } from './chip-host.js';
import { WarChip } from './war-chip.js';

/** Sync the variant, size, shape, theme, density and tone. */
function syncChipAppearance(host: WarChipHost, changed: PropertyValues): void {
  if (changed.has('variant'))
    host.variant = enumOr(host.variant, CHIP_VARIANTS, 'default');
  if (changed.has('size')) host.size = enumOr(host.size, CHIP_SIZES, 'md');
  if (changed.has('shape'))
    host.shape = enumOr(host.shape, CHIP_SHAPES, 'rounded');
  if (changed.has('theme')) {
    if (host.theme !== undefined)
      host.theme = enumOr(host.theme, CHIP_THEMES, undefined);
    syncChipScope(
      host,
      'data-war-theme',
      host.theme === 'auto' ? undefined : host.theme,
    );
  }
  if (changed.has('density')) {
    if (host.density !== undefined)
      host.density = enumOr(host.density, CHIP_DENSITIES, undefined);
    syncChipScope(host, 'data-war-density', host.density);
  }
  if (changed.has('tone') && host.tone !== undefined)
    host.tone = enumOr(host.tone, WAR_TONES, undefined);
}

/** Sync the custom color and report an invalid or low contrast value. */
function syncChipColor(host: WarChipHost, changed: PropertyValues): void {
  if (changed.has('color')) {
    if (host.color === undefined || host.color === '') {
      host.resolvedColor = undefined;
      if (host.color === '') host.color = undefined;
    } else {
      const raw = String(host.color);
      const analysis = parseChipColor(raw);
      if (!analysis) {
        host.resolvedColor = undefined;
        host.color = undefined;
        host.emit('chip-color-invalid', { color: raw });
      } else {
        host.resolvedColor = analysis;
        host.color = analysis.value;
        if (analysis.lowContrast && analysis.contrastRatio !== undefined) {
          host.emit('chip-color-contrast', {
            color: analysis.value,
            contrastRatio: analysis.contrastRatio,
            passesAA: false,
          });
          devWarn(
            'war-chip',
            `custom color "${analysis.value}" has low contrast (${analysis.contrastRatio}:1).`,
            WarChip.development || isDevMode(),
          );
        }
      }
    }
  }
}

/** Sync the tooltip delay, status, bidi, writing mode and unit system. */
function syncChipFormatting(host: WarChipHost, changed: PropertyValues): void {
  if (changed.has('tooltipDelay')) {
    const n = Number(host.tooltipDelay);
    host.tooltipDelay = Number.isFinite(n)
      ? Math.min(5000, Math.max(0, Math.round(n)))
      : 0;
  }
  if (changed.has('appearance') && host.appearance !== undefined)
    host.appearance = enumOr(host.appearance, WAR_APPEARANCES, undefined);
  if (changed.has('status') && host.status !== undefined) {
    const resolved = enumOr(host.status, STATUS_NAMES, undefined);
    if (resolved === undefined)
      emitChipWarning(host, `invalid status "${String(host.status)}" ignored.`);
    host.status = resolved;
  }
  if (changed.has('bidi')) host.bidi = enumOr(host.bidi, CHIP_BIDI, 'isolate');
  if (changed.has('writingMode'))
    host.writingMode = enumOr(
      host.writingMode,
      CHIP_WRITING_MODES,
      'horizontal-tb',
    );
  if (changed.has('unitSystem') && host.unitSystem !== undefined)
    host.unitSystem = enumOr(host.unitSystem, CHIP_UNIT_SYSTEMS, undefined);
}

/** Sync sampling, resize mode, point limit, minimum size and lazy parts. */
function syncChipLimits(host: WarChipHost, changed: PropertyValues): void {
  if (changed.has('sampling')) {
    const resolved = enumOr(host.sampling, CHIP_SAMPLING_METHODS, 'cap');
    if (resolved !== host.sampling)
      emitChipWarning(
        host,
        `invalid sampling "${String(host.sampling)}" fell back to "cap".`,
      );
    host.sampling = resolved;
  }
  if (changed.has('resizeMode')) {
    const resolved = enumOr(host.resizeMode, CHIP_RESIZE_MODES, 'none');
    if (resolved !== host.resizeMode)
      emitChipWarning(
        host,
        `invalid resizeMode "${String(host.resizeMode)}" fell back to "none".`,
      );
    host.resizeMode = resolved;
    if (resolved !== 'adapt') host.compact = false;
  }
  if (changed.has('maxPoints')) {
    const limit = Number(host.maxPoints);
    host.maxPoints =
      Number.isFinite(limit) && limit > 0 ? Math.trunc(limit) : 0;
  }
  if (changed.has('minSize')) {
    const min = Number(host.minSize);
    host.minSize = Number.isFinite(min) && min > 0 ? min : 0;
  }
  if (changed.has('lazyParts')) {
    if (!host.lazyParts) {
      host.partsReady = true;
    } else if (!host.partsObserved) {
      host.partsReady = false;
    }
  }
}

/** Sync the message catalog, the count and its maximum. */
function syncChipCount(host: WarChipHost, changed: PropertyValues): void {
  if (changed.has('messages')) {
    const valid: Record<string, Message> = {};
    const source = host.messages;
    if (typeof source === 'object' && source !== null) {
      for (const [key, message] of Object.entries(source)) {
        if (validateMessage(message).length === 0) valid[key] = message;
      }
    }
    host.catalog = valid;
  }
  if (changed.has('count')) {
    if (
      host.count === undefined ||
      host.count === null ||
      (host.count as unknown) === ''
    ) {
      host.invalidCount = false;
      host.count = undefined;
    } else {
      const raw = host.count as unknown;
      const normalized =
        typeof raw === 'string' ? normalizeDigits(raw.trim()) : raw;
      const parsed =
        typeof normalized === 'number'
          ? normalized
          : typeof normalized === 'string' && normalized !== ''
            ? Number(normalized)
            : NaN;
      if (
        isInvalidChipCount(normalized) ||
        !Number.isFinite(parsed) ||
        !Number.isInteger(parsed) ||
        parsed < 0
      ) {
        host.invalidCount = true;
        host.count = undefined;
        emitChipWarning(host, `invalid count "${String(raw)}" ignored.`);
      } else {
        host.invalidCount = false;
        host.count = parsed;
      }
    }
  }
  if (changed.has('countMax')) {
    const max = Number(host.countMax);
    host.countMax = Number.isFinite(max) && max >= 0 ? Math.floor(max) : 99;
  }
}

/** Sync remove keys, undo window, announcements, tooltip, value and menu. */
function syncChipBehavior(host: WarChipHost, changed: PropertyValues): void {
  if (changed.has('avatar')) host.avatarFailed = false;
  if (changed.has('removeKeys'))
    host.removeKeys = Array.isArray(host.removeKeys)
      ? host.removeKeys.filter((key) => typeof key === 'string' && key)
      : [...DEFAULT_REMOVE_KEYS];
  if (changed.has('undoWindow')) {
    const undo = Number(host.undoWindow);
    host.undoWindow = Number.isFinite(undo) && undo > 0 ? Math.floor(undo) : 0;
  }
  if (changed.has('announceLevel'))
    host.announceLevel = enumOr(host.announceLevel, ANNOUNCE_LEVELS, 'off');
  if (changed.has('textAlternative'))
    host.textAlternative = enumOr(
      host.textAlternative,
      TEXT_ALTERNATIVES,
      'hidden',
    );
  if (changed.has('motion')) host.motion = enumOr(host.motion, MOTIONS, 'auto');
  if (
    changed.has('tooltip') ||
    changed.has('showOnFocus') ||
    changed.has('showOnHover')
  )
    syncChipTooltip(host);
  if (!host.hasUpdated) host.hasMenuContent = hasChipSlottedMenu(host);
  if (changed.has('value')) {
    const raw: unknown = host.value;
    if (typeof raw === 'number' || typeof raw === 'bigint')
      host.value = Number.isFinite(Number(raw)) ? String(raw) : '';
    else if (raw !== null && typeof raw === 'object') {
      host.data ??= raw;
      host.value = '';
    } else if (typeof raw !== 'string') host.value = '';
  }
  if (changed.has('menu') && !host.menu) toggleChipMenu(host, false);
}

/** Sync chip before update: normalise every changed property in the original order. */
export function syncChipBeforeUpdate(
  host: WarChipHost,
  changed: PropertyValues,
): void {
  syncChipAppearance(host, changed);
  syncChipColor(host, changed);
  syncChipFormatting(host, changed);
  syncChipLimits(host, changed);
  syncChipCount(host, changed);
  syncChipBehavior(host, changed);
  // Input chips are removable without the `removable` property that loads the code.
  if (changed.has('variant') && host.variant === 'input')
    handleChipCode(host, 'removal', 'preload', () => undefined);
}
