import { interpolate } from './spinner-i18n.js';
import type { PropertyValues } from 'lit';
import { WarUITestMode } from '../../base/dev-warn.js';
import { enumOr } from '../../base/variants.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { spinnerProviderValues } from './spinner-config.js';
import { ALIGNS,COLORS,VARIANTS } from './spinner-constants.js';
import { clearPersisted,normalizeStages,pushSample,readPersisted,writePersisted } from './spinner-control.js';
import type { SpinnerHost } from './spinner-host.js';
import { isAnchorVisible } from './spinner-overlay.js';
import { normalizeSpinnerMode } from './spinner-reliability.js';
import { parseTheme } from './spinner-theme.js';
import { resolveButton, resolveAnchor } from './spinner-button-anchor.js';
import { getCurrentAngle, syncGroupClock } from './spinner-messages-render-state.js';
import { syncGate } from './spinner-timers-escalation.js';
import { applyLayout, applySemantics } from './spinner-updated-layout.js';
import { syncTheme } from './spinner-visibility-lifecycle.js';
import { hasWrappedContent, resolvedMode, getLayerMode } from './spinner-visibility-requests.js';

/** Executes syncStage for WarSpinner. */
export function syncStage(host: SpinnerHost): void {
  const info = host.stageInfo;
  if (!info || info.stage.name === host.reportedStage) return;
  const names = normalizeStages(host.stages).map((stage) => stage.name);
  const before =
    host.reportedStage === undefined ? -1 : names.indexOf(host.reportedStage);
  const skipped =
    before >= 0 && info.index > before + 1
      ? names.slice(before + 1, info.index)
      : [];
  const previous = host.reportedStage;
  host.reportedStage = info.stage.name;
  host.emit('stagechange', {
    stage: info.stage.name,
    index: info.index,
    previous,
    total: info.total,
    skipped,
  });
}

/** Computes stageInfo for WarSpinner. */
export function getStageInfo(host: SpinnerHost): | { stage: { name: string; label: string }; index: number; total: number; text: string } | undefined {
  const stages = normalizeStages(host.stages);
  const index = stages.findIndex((stage) => stage.name === host.currentStage);
  const stage = stages[index];
  if (!stage) return undefined;
  return {
    stage,
    index,
    total: stages.length,
    text: interpolate(host.strings?.stageOfTotal ?? '{label} ({current} of {total})', {
      label: stage.label,
      current: String(index + 1),
      total: String(stages.length),
    }),
  };
}

/** Executes syncPersist for WarSpinner. */
export function syncPersist(host: SpinnerHost, changed: PropertyValues): void {
  const key = host.persist && host.persistKey ? host.persistKey : undefined;
  if (host.persistedKey !== undefined && host.persistedKey !== key) {
    clearPersisted(host.persistedKey);
    host.persistedKey = undefined;
  }
  if (!key || !host.isConnected) return;
  if (
    host.persistedKey !== key ||
    changed.has('active') ||
    changed.has('persist') ||
    changed.has('persistKey')
  ) {
    writePersisted(key, {
      active: host.active !== false,
      startedAt: host.activeSince ?? Date.now(),
    });
  }
  host.persistedKey = key;
}

/** Executes restorePersisted for WarSpinner. */
export function restorePersisted(host: SpinnerHost): void {
  if (!host.persist || !host.persistKey) return;
  const saved = readPersisted(host.persistKey);
  if (!saved) return;
  host.persistedKey = host.persistKey;
  host.nextReason = 'restore';
  host.active = saved.active;
  if (saved.active) {
    host.activeSince = saved.startedAt;
    host.restored = true;
  }
  host.restoreDetail = {
    active: saved.active,
    elapsed: saved.active ? Math.max(0, Date.now() - saved.startedAt) : 0,
  };
}

/** Executes applyConfigDefaults for WarSpinner. */
export function applyConfigDefaults(host: SpinnerHost): void {
  const provider = host.isConnected ? spinnerProviderValues(host) : undefined;
  const globalConfig = WarUIConfig.get() as {
    size?: string;
    variant?: string;
    color?: string;
    respectReducedMotion?: boolean;
  };
  host.applyingConfigDefaults = true;
  try {
    if (!host.explicitConfigProps.has('size')) {
      const nextSize = provider?.size ?? globalConfig.size ?? 'md';
      host.size = nextSize;
      host.appliedConfigValues.size = nextSize;
    }
    if (!host.explicitConfigProps.has('variant')) {
      const nextVariant = provider?.variant ?? globalConfig.variant ?? 'primary';
      host.variant = nextVariant;
      host.appliedConfigValues.variant = nextVariant;
    }
    if (!host.explicitConfigProps.has('color')) {
      const nextColor = provider?.color ?? globalConfig.color;
      host.color = nextColor;
      if (nextColor !== undefined) host.appliedConfigValues.color = nextColor;
      else delete host.appliedConfigValues.color;
    }
    if (!host.explicitConfigProps.has('respectReducedMotion')) {
      const nextMotion =
        provider?.respectReducedMotion ??
        globalConfig.respectReducedMotion ??
        true;
      host.respectReducedMotion = nextMotion;
      host.appliedConfigValues.respectReducedMotion = nextMotion ? '' : 'false';
    }
  } finally {
    host.applyingConfigDefaults = false;
  }
}

/** Executes willUpdate for WarSpinner. */
export function willUpdate(host: SpinnerHost, changed: PropertyValues): void {
  applyConfigDefaults(host);
  if (changed.has('active') && host.hasUpdated) host.restored = false;
  if (!host.hasUpdated) restorePersisted(host);
  host.wrapped = hasWrappedContent(host);
  syncSpinnerLayerAttributes(host);
  syncGate(host);
  host.toggleAttribute('data-idle', !host.presented);
  if (changed.has('active') || changed.has('presented'))
    host.escalationIndex = -1;
  if (
    host.determinate &&
    (changed.has('value') ||
      changed.has('min') ||
      changed.has('max') ||
      changed.has('determinate') ||
      changed.has('activeSegments'))
  )
    host.samples = pushSample(host.samples, {
      time: Date.now(),
      fraction: host.fraction,
    });
  if (changed.has('src')) host.imageFailed = false;
  resolveSpinnerChanges(host, changed);
  if (changed.has('messages')) host.messageIndex = 0;
  syncGroupClock(host);
  applyLayout(host);
  if (changed.has('determinate') && host.hasUpdated && host.determinate) {
    host.settleFrom = getCurrentAngle(host);
  }
  applySemantics(host);
  setSpinnerDataAttributes(host);
}

/** Writes the layer, wrapped and anchored attributes and returns the layer mode. */
function syncSpinnerLayerAttributes(host: SpinnerHost) {
  const mode = getLayerMode(host);
  if (mode) host.setAttribute('data-layer', mode);
  else host.removeAttribute('data-layer');
  host.toggleAttribute('data-wrapped', host.wrapped);
  host.anchorAvailable = host.hasAnchor
    ? isAnchorVisible(resolveAnchor(host), host.ownerDocument.defaultView)
    : true;
  host.toggleAttribute('data-anchored', host.hasAnchor && mode === undefined);
  if (host.buttonMode && !host.buttonScope.target) {
    const btn = resolveButton(host);
    if (btn && btn !== host)
      host.pendingButtonWidth = host.buttonScope.capture(btn);
  }
  return mode;
}

/** Normalizes the mode, variant, color, theme and align values that changed. */
function resolveSpinnerChanges(host: SpinnerHost, changed: PropertyValues): void {
  if (changed.has('mode')) host.mode = normalizeSpinnerMode(host.mode);
  if (changed.has('variant'))
    host.variant = enumOr(host.variant, VARIANTS, 'primary');
  if (changed.has('color') && host.color != null)
    host.color = enumOr(host.color, COLORS, undefined);
  if (changed.has('theme')) {
    host.theme = parseTheme(host.theme);
    syncTheme(host);
  }
  if (changed.has('align') && host.align !== undefined && host.align !== null)
    host.align = enumOr(host.align, ALIGNS, undefined);
}

/** Writes the data attributes that mirror the spinner state. */
function setSpinnerDataAttributes(host: SpinnerHost): void {
  host.setAttribute('data-war-spinning', String(host.running));
  host.setAttribute('data-war-mode', resolvedMode(host));
  host.setAttribute('data-war-variant', enumOr(host.variant, VARIANTS, 'primary'));
  host.setAttribute('data-war-determinate', String(host.isProgress));
  host.toggleAttribute('data-page-hidden', host.pageHidden);
  host.toggleAttribute(
    'data-instant-transitions',
    WarUITestMode.instantTransitions,
  );
}

export { getStageInfo as stageInfo };
