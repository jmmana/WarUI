import type { CopyButtonHost } from './copy-button-host.js';
import type { PropertyValues } from 'lit';
import type { WarCopyButton } from './war-copy-button.js';
import {
  enumOr,
  WAR_TONES,
  WAR_APPEARANCES,
  WAR_SHAPES,
} from '../../base/variants.js';
import { COPY_SAMPLING_METHODS } from './copy-reliability.js';
import {
  COPY_SIZES,
  FORMATS,
  ANIMATIONS,
  SOURCE_PROPERTIES,
  VARIANTS,
} from './copy-button-constants.js';
import { COPY_THEMES, COPY_DENSITIES } from './copy-theming.js';
import {
  FALLBACK_MODES,
  parseShortcut,
  type WarCopySupportStatus,
  queryClipboardPermission,
  detectSecureContext,
  isInIframe,
  type WarCopyPermissionState,
  loadPersistedSettings,
  savePersistedSettings,
  clearPersistedSettings,
} from './copy-security.js';
import { TOAST_POSITIONS } from './copy-feedback.js';
import { TOOLTIP_PLACEMENTS } from './copy-layout.js';
import {
  ANNOUNCE_LEVELS,
  TEXT_ALTERNATIVES,
  MOTIONS,
  ITEM_ROLES,
} from './copy-a11y.js';
import {
  COPY_BIDI_MODES,
  COPY_WRITING_MODES,
  COPY_UNIT_SYSTEMS,
} from './copy-i18n.js';
import { getActiveClock } from './copy-diagnostics-control.js';
import { handleFeedbackExpire } from './copy-feedback-state.js';
import { syncLocale } from './copy-locale-formatting.js';
import { isEmpty } from './copy-accessibility-announce.js';

/** Executes willUpdate for WarCopyButton. */
export function willUpdate(
  host: CopyButtonHost,
  changed: PropertyValues<WarCopyButton>,
): void {
  host.perfTracker.beginRender(getActiveClock(host).now());
  if (changed.has('sampling'))
    host.sampling = enumOr(host.sampling, COPY_SAMPLING_METHODS, 'none');
  if (changed.has('size')) host.size = enumOr(host.size, COPY_SIZES, 'md');
  if (changed.has('theme'))
    host.theme = enumOr(host.theme, COPY_THEMES, 'auto');
  if (changed.has('density') && host.density !== undefined)
    host.density = enumOr(host.density, COPY_DENSITIES, undefined);
  if (changed.has('format')) host.format = enumOr(host.format, FORMATS, 'text');
  handleHas(changed, host);
  if (changed.has('tooltipPlacement') || changed.has('iconOnly'))
    host.flipped = false;
  if (changed.has('announceLevel'))
    host.announceLevel = enumOr(host.announceLevel, ANNOUNCE_LEVELS, 'brief');
  if (changed.has('textAlternative'))
    host.textAlternative = enumOr(
      host.textAlternative,
      TEXT_ALTERNATIVES,
      'none',
    );
  if (changed.has('motion')) host.motion = enumOr(host.motion, MOTIONS, 'auto');
  if (changed.has('itemRole') && host.itemRole !== undefined)
    host.itemRole = enumOr(host.itemRole, ITEM_ROLES, undefined);
  if (changed.has('tooltip') && !host.tooltip.trim()) {
    host.tooltipOpen = false;
  }
  if (changed.has('bidi'))
    host.bidi = enumOr(host.bidi, COPY_BIDI_MODES, 'isolate');
  if (changed.has('writingMode'))
    host.writingMode = enumOr(
      host.writingMode,
      COPY_WRITING_MODES,
      'horizontal-tb',
    );
  if (changed.has('unitSystem') && host.unitSystem !== undefined)
    host.unitSystem = enumOr(host.unitSystem, COPY_UNIT_SYSTEMS, undefined);
  syncLocale(host);
}
/** Handles has for willUpdate. */
function handleHas(changed: PropertyValues<WarCopyButton>, host: CopyButtonHost) {
  if (changed.has('fallback'))
    host.fallback = enumOr(host.fallback, FALLBACK_MODES, 'auto');
  if (changed.has('animation'))
    host.animation = enumOr(host.animation, ANIMATIONS, 'none');
  if (changed.has('toast') && host.toast !== undefined)
    host.toast = enumOr(host.toast, TOAST_POSITIONS, undefined);
  if (changed.has('shortcut'))
    host.parsedShortcut = parseShortcut(host.shortcut);
  if (changed.has('persistKey')) {
    host.persistedHydrated = false;
    applyPersistedHydration(host);
  } else if (host.persistedHydrated &&
    !host.hydratingPersist &&
    host.persistKey.trim() &&
    (['format', 'delimiter', 'trim', 'keepHash'] as const).some((k) => changed.has(k)
    )) {
    applySettingsPersist(host);
  }
  if (changed.has('disabled') && host.disabled) host.reset();
  if (host.state !== 'idle' && SOURCE_PROPERTIES.some((k) => changed.has(k)))
    handleFeedbackExpire(host); // the value changed: re-arm without killing clear timer
  if (host.disableWhenEmpty || host.isEmpty) isEmpty(host);
  if (changed.has('tone') && host.tone !== undefined)
    host.tone = enumOr(host.tone, WAR_TONES, undefined);
  if (changed.has('appearance') && host.appearance !== undefined)
    host.appearance = enumOr(host.appearance, WAR_APPEARANCES, undefined);
  if (changed.has('shape') && host.shape !== undefined)
    host.shape = enumOr(host.shape, WAR_SHAPES, undefined);
  if (changed.has('tooltipPlacement'))
    host.tooltipPlacement = enumOr(
      host.tooltipPlacement,
      TOOLTIP_PLACEMENTS,
      'bottom'
    );
  if (changed.has('variant') && host.variant !== undefined) {
    host.variant = enumOr(host.variant, VARIANTS, undefined);
    // `variant` wins over `appearance`; `filled` and `ghost` need none.
    if (host.variant) {
      host.appearance = host.variant === 'outlined' ? 'outlined' : undefined;
    }
  }
}

/** Computes supported for WarCopyButton. */
export function getSupported(host: CopyButtonHost): boolean {
  return computeSupportStatus(host).supported;
}
/** Executes checkSupport for WarCopyButton. */
export async function isSupport(
  host: CopyButtonHost,
): Promise<WarCopySupportStatus> {
  const win = host.ownerDocument?.defaultView;
  if (!host.clipboard) {
    const { state, status } = await queryClipboardPermission(win);
    host.permissionState = state;
    if (host.permissionStatus && host.permissionStatus !== status) {
      host.permissionStatus.onchange = null;
    }
    if (status) {
      host.permissionStatus = status;
      status.onchange = () => {
        host.permissionState =
          status.state === 'granted' ||
          status.state === 'prompt' ||
          status.state === 'denied'
            ? status.state
            : 'unknown';
        host.requestUpdate();
      };
    }
  }
  return computeSupportStatus(host);
}
/** Executes computeSupportStatus for WarCopyButton. */
export function computeSupportStatus(
  host: CopyButtonHost,
): WarCopySupportStatus {
  const doc = host.ownerDocument;
  const win = doc?.defaultView;
  const secureContext = host.clipboard ? true : detectSecureContext(win);
  const iframe = isInIframe(win);
  const clipboardApi = Boolean(
    host.clipboard ||
    (secureContext &&
      typeof win?.navigator?.clipboard?.writeText === 'function'),
  );
  const fallbackAllowed = !host.noFallback && host.fallback !== 'none';
  const fallback = fallbackAllowed && typeof doc?.execCommand === 'function';
  const permission: WarCopyPermissionState = host.clipboard
    ? 'granted'
    : host.permissionState;
  const usableClipboard =
    host.fallback !== 'selection' && clipboardApi && permission !== 'denied';
  const supported = usableClipboard || fallback;
  let reason: WarCopySupportStatus['reason'];
  if (!usableClipboard) {
    if (!secureContext) reason = 'insecure-context';
    else if (permission === 'denied') reason = 'permission-denied';
    else reason = 'unsupported';
  }
  return {
    supported,
    secureContext,
    clipboardApi,
    fallback,
    permission,
    iframe,
    ...(reason ? { reason } : {}),
  };
}
/** Applies the persisted settings to the button. */
export function applyPersistedHydration(host: CopyButtonHost): void {
  if (host.persistedHydrated || !host.persistKey.trim()) return;
  host.persistedHydrated = true;
  const saved = loadPersistedSettings(
    host.persistKey,
    host.ownerDocument?.defaultView,
    host.storage,
  );
  if (!saved) return;
  host.hydratingPersist = true;
  try {
    if (saved.format !== undefined) host.format = saved.format;
    if (saved.delimiter !== undefined) host.delimiter = saved.delimiter;
    if (saved.trim !== undefined) host.trim = saved.trim;
    if (saved.keepHash !== undefined) host.keepHash = saved.keepHash;
  } finally {
    host.hydratingPersist = false;
  }
}
/** Saves the settings in storage. */
export function applySettingsPersist(host: CopyButtonHost): void {
  if (!host.persistKey.trim()) return;
  savePersistedSettings(
    host.persistKey,
    {
      format: host.format,
      delimiter: host.delimiter,
      trim: host.trim,
      keepHash: host.keepHash,
    },
    host.ownerDocument?.defaultView,
    host.storage,
  );
}
/** Removes the persisted settings. */
export function applyPersistedClear(host: CopyButtonHost): void {
  clearPersistedSettings(
    host.persistKey,
    host.ownerDocument?.defaultView,
    host.storage,
  );
  host.hydratingPersist = true;
  try {
    host.format = 'text';
    host.delimiter = '';
    host.trim = false;
    host.keepHash = false;
  } finally {
    host.hydratingPersist = false;
  }
}
/** Computes isMacPlatform for WarCopyButton. */
export function isMacPlatform(host: CopyButtonHost): boolean {
  const nav = host.ownerDocument?.defaultView?.navigator;
  const uaData = (nav as { userAgentData?: { platform?: string } } | undefined)
    ?.userAgentData;
  const platform = uaData?.platform ?? nav?.platform ?? nav?.userAgent ?? '';
  return /mac|iphone|ipad|ipod/i.test(platform);
}
