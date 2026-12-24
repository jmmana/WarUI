import type { PropertyValues } from 'lit';
import { clamp, enumOr, WAR_APPEARANCES, WAR_SHAPES, WAR_SIZES, WAR_TONES } from '../../base/variants.js';
import { devWarn } from '../../base/dev-warn.js';
import { scriptLineHeight, validLocale } from './collapse-locale.js';
import type { WarCollapseToggleDetail } from './collapse-types.js';
import { collapseThemes, collapseDensities, collapsePalettes } from './collapse-constants.js';
import type { CollapseHost } from './collapse-host.js';
import type { WarCollapse } from './war-collapse.js';

/** Executes willUpdate for WarCollapse. */
export function willUpdate(host: CollapseHost, changed: PropertyValues<WarCollapse>): void {
  applyLookDefaults(host);
  applyBehaviorDefaults(host, changed);
  applyLocaleDefaults(host, changed);
  syncOpenState(host, changed);
}

/** Pins the locale and normalises the look properties of the collapse. */
function applyLookDefaults(host: CollapseHost): void {
  const pinned = validLocale(host.fixedLocale);
  if (pinned) {
    host.locale = pinned;
    host.formatLocale = pinned;
  }
  host.theme = enumOr(host.theme, collapseThemes, undefined);
  host.density = enumOr(host.density, collapseDensities, undefined);
  host.tone = enumOr(host.tone, WAR_TONES, undefined);
  host.appearance = enumOr(host.appearance, WAR_APPEARANCES, undefined);
  host.size = enumOr(host.size, WAR_SIZES, 'md');
  host.shape = enumOr(host.shape, WAR_SHAPES, 'rounded');
  host.palette = enumOr(host.palette, collapsePalettes, 'none');
  host.colorScale = Math.round(clamp(host.colorScale, 1, 3, 1));
  host.fontScale = clamp(host.fontScale, 0.75, 2, 1);
}

/** Normalises the open state and the behavior properties of the collapse. */
function applyBehaviorDefaults(host: CollapseHost, changed: PropertyValues<WarCollapse>): void {
  if (!host.hasUpdated && host.open === undefined)
    host.open = host.loadOpen() ?? host.defaultOpen === true;
  else if (typeof host.open !== 'boolean')
    host.open = changed.get('open') === true;
  host.orientation = enumOr(
    host.orientation,
    ['vertical', 'horizontal'] as const,
    'vertical',
  );
  host.hashSync = enumOr(
    host.hashSync,
    ['push', 'replace'] as const,
    undefined,
  );
  host.animation = enumOr(
    host.animation,
    ['height', 'fade', 'slide', 'scale', 'none'] as const,
    'height',
  );
  host.trigger = enumOr(host.trigger, ['click', 'hover'] as const, 'click');
  host.icon = enumOr(host.icon, ['plus', 'chevron', 'none'] as const, 'plus');
  host.iconPosition = enumOr(
    host.iconPosition,
    ['start', 'end'] as const,
    'end',
  );
  host.triggerArea = enumOr(
    host.triggerArea,
    ['header', 'icon'] as const,
    'header',
  );
  host.announceLevel = enumOr(
    host.announceLevel,
    ['off', 'brief', 'verbose'] as const,
    'brief',
  );
  host.textAlternative = enumOr(
    host.textAlternative,
    ['none', 'visible', 'assistive'] as const,
    'none',
  );
  host.motion = enumOr(
    host.motion,
    ['auto', 'reduce', 'full'] as const,
    'auto',
  );
  if (typeof host.tooltip !== 'string') host.tooltip = '';
}

/** Normalises the locale properties and syncs the direction and line height. */
function applyLocaleDefaults(host: CollapseHost, changed: PropertyValues<WarCollapse>): void {
  host.pseudoLocale = enumOr(
    host.pseudoLocale,
    ['off', 'expand', 'mirror', 'full'] as const,
    'off',
  );
  host.bidi = enumOr(host.bidi, ['auto', 'ltr', 'rtl'] as const, 'auto');
  host.writingMode = enumOr(
    host.writingMode,
    [
      'horizontal-tb',
      'vertical-rl',
      'vertical-lr',
      'sideways-rl',
      'sideways-lr',
    ] as const,
    'horizontal-tb',
  );
  if (changed.has('locale')) host.syncLang();
  if (changed.has('messages'))
    for (const [language, catalog] of Object.entries(host.messages ?? {}))
      host.catalog.register(language, catalog);
  host.setAttribute('data-dir', host.direction);
  host.style?.setProperty('--war-collapse-writing-mode', host.writingMode);
  const height =
    host.lineHeight > 0
      ? clamp(host.lineHeight, 0.5, 4, 1.5)
      : scriptLineHeight(host.i18n.locale);
  if (height)
    host.style?.setProperty('--war-collapse-line-height', String(height));
  else host.style?.removeProperty('--war-collapse-line-height');
}

/** Warns about a missing label and syncs the mounted state and focus when `open` changes. */
function syncOpenState(host: CollapseHost, changed: PropertyValues<WarCollapse>): void {
  if (!host.warned && !host.triggerName && typeof host.label === 'string') {
    host.warned = true;
    devWarn(
      'war-collapse',
      'provide a label, aria-label or labelledby so the trigger has an accessible name.',
    );
  }
  if (!host.hasUpdated || changed.has('open')) {
    const panel = host.renderRoot?.querySelector<HTMLElement>('[part=panel]');
    host.beforeHeight = host.measure(panel);
    host.revealed =
      host.open ||
      !!(host.hasUpdated && host.animationDuration && panel?.animate);
    host.mounted =
      host.open || (host.keepMounted && (host.mounted || !host.lazy));
    const active = host.shadowRoot?.activeElement;
    const pageActive = host.ownerDocument?.activeElement;
    if (
      !host.open &&
      (panel?.contains(active ?? null) ||
        (pageActive &&
          [
            ...((
              panel?.querySelector(
                'slot:not([name])',
              ) as HTMLSlotElement | null
            )?.assignedElements() ?? []),
          ].some((node) => node.contains(pageActive))))
    ) {
      host.triggerButton?.focus();
    }
  }
}

/** Executes firstUpdated for WarCollapse. */
export function firstUpdated(host: CollapseHost): void {
  host.baseline = host.snapshot();
}

/** Executes updated for WarCollapse. */
export function updated(host: CollapseHost, changed: PropertyValues<WarCollapse>): void {
  if (changed.has('brand')) host.applyBrand();
  if (
    host.contentProvider &&
    host.open === true &&
    !host.providedLoaded &&
    host.providedFailure === undefined &&
    !host.providing
  )
    void host.loadProvided();
  host.syncItem();
  host.reportLocale();
  if (
    changed.has('tooltip') ||
    changed.has('headerTooltip') ||
    changed.has('hint') ||
    changed.has('header') ||
    changed.has('subtitle') ||
    changed.has('label') ||
    changed.has('maxLabelLength') ||
    changed.has('abbreviate')
  )
    host.syncTooltip();
  if (changed.has('loading') && changed.get('loading') !== undefined) {
    if (host.announceLevel === 'verbose')
      host.announce(
        host.i18n.message(
          host.loading ? 'loading' : 'collapseLoadingFinished',
        ),
        'loading',
      );
  }
  if (
    changed.has('lines') ||
    changed.has('open') ||
    changed.has('autoToggle')
  )
    host.observePreview();
  syncStateAttributes(host);
  applyToggleMotion(host, changed);
}

/** Mirrors the open, disabled, loading and empty states and the font scale onto the host. */
function syncStateAttributes(host: CollapseHost): void {
  const states = [host.open ? 'open' : 'closed'];
  if (host.disabled) states.push('disabled');
  if (host.loading) states.push('loading');
  if (host.empty) states.push('empty');
  host.setAttribute('data-state', states.join(' '));
  if (host.fontScale === 1)
    host.style?.removeProperty('--collapse-font-scale');
  else
    host.style?.setProperty('--collapse-font-scale', String(host.fontScale));
}

/** Announces and animates an `open` change, reporting the toggle detail. */
function applyToggleMotion(host: CollapseHost, changed: PropertyValues<WarCollapse>): void {
  const previous = changed.get('open');
  if (typeof previous !== 'boolean' || previous === host.open) return;
  const detail: WarCollapseToggleDetail = {
    open: host.open === true,
    previous,
    source: host.source,
  };
  host.source = 'property';
  host.announceState(detail.open);
  host.transition = host.runMotion(detail);
}
