import type { PropertyValues } from 'lit';
import { WAR_APPEARANCES, WAR_SHAPES, WAR_SIZES, WAR_TONES, enumOr } from '../../base/variants.js';
import { iconButtonMessages } from './icon-button-i18n.js';
import { WAR_ICON_ANIMATIONS, LABEL_POSITIONS, MIRRORS, TYPES } from './icon-button-constants.js';
import type { IconButtonHost } from './icon-button-host.js';
import type { WarIconButton } from './war-icon-button.js';

/** Normalises size, shape and related options before an update. */
export function willUpdate(host: IconButtonHost, changed: PropertyValues<WarIconButton>): void {
  if (changed.has('size')) host.size = enumOr(host.size, WAR_SIZES, 'md');
  if (changed.has('shape'))
    host.shape = enumOr(host.shape, WAR_SHAPES, 'rounded');
  if (changed.has('mirror'))
    host.mirror = enumOr(host.mirror, MIRRORS, 'auto');
  if (changed.has('type')) host.type = enumOr(host.type, TYPES, 'button');
  if (changed.has('animation'))
    host.animation = enumOr(host.animation, WAR_ICON_ANIMATIONS, 'none');
  if (changed.has('labelPosition')) {
    host.labelPosition = enumOr(host.labelPosition, LABEL_POSITIONS, 'end');
  }
  if (changed.has('tone') && host.tone !== undefined) {
    host.tone = enumOr(host.tone, WAR_TONES, undefined);
  }
  if (changed.has('appearance') && host.appearance !== undefined) {
    host.appearance = enumOr(host.appearance, WAR_APPEARANCES, undefined);
  }
  if (changed.has('labelMinWidthPx') && host.hasUpdated) host.watchWidth();
  if (changed.has('lazy') && host.hasUpdated) host.watchVisibility();
  if (changed.has('image')) host.imageFailed = false;
  if (
    host.hasUpdated &&
    (changed.has('active') ||
      changed.has('icon') ||
      changed.has('activeIcon')) &&
    host.animation !== 'none' &&
    !host.prefersReducedMotion()
  ) {
    host.animationRun++;
  }
  host.refreshIcon();
}

/** Reads the slotted content and replays focus or click requested before the first render. */
export function firstUpdated(host: IconButtonHost): void {
  host.syncSlotted();
  if (host.pendingFocus) host.focus(host.pendingFocus);
  if (host.pendingClick) host.click();
  host.pendingFocus = undefined;
  host.pendingClick = false;
}

/** Reports pending errors and syncs what depends on the changed properties. */
export function updated(host: IconButtonHost, changed: PropertyValues<WarIconButton>): void {
  const error = host.pendingError;
  host.pendingError = undefined;
  if (error) host.emit('icon-button-error', error);
  if (changed.has('label') || changed.has('image')) host.warnWithoutLabel();
  host.trackChanges(changed);
  if (changed.has('fontScale')) {
    const scale = Number(host.fontScale);
    if (Number.isFinite(scale) && scale >= 0.5 && scale <= 3)
      host.style.setProperty('--war-icon-button-font-scale', String(scale));
    else host.style.removeProperty('--war-icon-button-font-scale');
  }
  if (changed.has('lineHeight')) {
    const lh = Number(host.lineHeight);
    if (Number.isFinite(lh) && lh >= 0.8 && lh <= 4)
      host.style.setProperty('--war-icon-button-line-height', String(lh));
    else host.style.removeProperty('--war-icon-button-line-height');
  }
  if (changed.has('locale')) {
    void iconButtonMessages
      .load(host.effectiveLocale)
      .then(() => host.requestUpdate());
    if (changed.get('locale') !== undefined || host.locale)
      host.emit('icon-button-localechange', {
        locale: host.effectiveLocale,
        dir: host.rtl ? 'rtl' : 'ltr',
      });
  }
  host.syncStates();
  if (changed.has('shortcut')) host.syncShortcut();
  if (changed.has('responsive')) host.watchResponsive();
}

/** Executes trackChanges for WarIconButton. */
export function trackChanges(host: IconButtonHost, changed: PropertyValues<WarIconButton>): void {
  if (!host.hasUpdated) return;
  const t = (key: string): string => host.t(key);
  const notes: string[] = [];
  if (
    changed.has('active') &&
    host.toggle &&
    changed.get('active') !== undefined
  )
    notes.push(
      t(host.active ? 'iconButtonStatePressed' : 'iconButtonStateNotPressed'),
    );
  if (changed.has('loading') && host.loading)
    notes.push(t('iconButtonStateBusy'));
  if (changed.has('disabled') && host.disabled)
    notes.push(t('iconButtonStateDisabled'));
  if (!notes.length) return;
  host.changeLog.push(...notes);
  if (host.changeLog.length > 20)
    host.changeLog.splice(0, host.changeLog.length - 20);
  if (host.verbosity === 'verbose') host.say(notes.join(', '));
}
