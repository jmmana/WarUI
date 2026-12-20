import type { PropertyValues } from 'lit';
import { WarUITestMode } from '../../base/dev-warn.js';
import { enumOr } from '../../base/variants.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { spinnerProviderValues } from './spinner-config.js';
import { ALIGNS,COLORS,VARIANTS } from './spinner-constants.js';
import { clearPersisted,normalizeStages,pushSample,readPersisted,stageText,writePersisted } from './spinner-control.js';
import type { SpinnerHost } from './spinner-host.js';
import { isAnchorVisible } from './spinner-overlay.js';
import { normalizeSpinnerMode } from './spinner-reliability.js';
import { parseTheme } from './spinner-theme.js';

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
export function stageInfo(host: SpinnerHost): | { stage: { name: string; label: string }; index: number; total: number; text: string } | undefined {
  const stages = normalizeStages(host.stages);
  const index = stages.findIndex((stage) => stage.name === host.currentStage);
  const stage = stages[index];
  if (!stage) return undefined;
  return {
    stage,
    index,
    total: stages.length,
    text: stageText(stage.label, index, stages.length),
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
  host.applyConfigDefaults();
  if (changed.has('active') && host.hasUpdated) host.restored = false;
  if (!host.hasUpdated) host.restorePersisted();
  host.wrapped = host.hasWrappedContent();
  const mode = syncSpinnerLayerAttributes(host);
  host.syncGate();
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
  normalizeSpinnerChanges(host, changed);
  if (changed.has('messages')) host.messageIndex = 0;
  host.syncGroupClock();
  host.applyLayout();
  if (changed.has('determinate') && host.hasUpdated && host.determinate) {
    host.settleFrom = host.currentAngle();
  }
  host.applySemantics();
  writeSpinnerDataAttributes(host);
}

/** Writes the layer, wrapped and anchored attributes and returns the layer mode. */
function syncSpinnerLayerAttributes(host: SpinnerHost) {
  const mode = host.layerMode;
  if (mode) host.setAttribute('data-layer', mode);
  else host.removeAttribute('data-layer');
  host.toggleAttribute('data-wrapped', host.wrapped);
  host.anchorAvailable = host.hasAnchor
    ? isAnchorVisible(host.resolveAnchor(), host.ownerDocument.defaultView)
    : true;
  host.toggleAttribute('data-anchored', host.hasAnchor && mode === undefined);
  if (host.buttonMode && !host.buttonScope.target) {
    const btn = host.resolveButton();
    if (btn && btn !== host)
      host.pendingButtonWidth = host.buttonScope.capture(btn);
  }
  return mode;
}

/** Normalizes the mode, variant, color, theme and align values that changed. */
function normalizeSpinnerChanges(host: SpinnerHost, changed: PropertyValues): void {
  if (changed.has('mode')) host.mode = normalizeSpinnerMode(host.mode);
  if (changed.has('variant'))
    host.variant = enumOr(host.variant, VARIANTS, 'primary');
  if (changed.has('color') && host.color != null)
    host.color = enumOr(host.color, COLORS, undefined);
  if (changed.has('theme')) {
    host.theme = parseTheme(host.theme);
    host.syncTheme();
  }
  if (changed.has('align') && host.align !== undefined && host.align !== null)
    host.align = enumOr(host.align, ALIGNS, undefined);
}

/** Writes the data attributes that mirror the spinner state. */
function writeSpinnerDataAttributes(host: SpinnerHost): void {
  host.setAttribute('data-war-spinning', String(host.running));
  host.setAttribute('data-war-mode', host.resolvedMode);
  host.setAttribute('data-war-variant', enumOr(host.variant, VARIANTS, 'primary'));
  host.setAttribute('data-war-determinate', String(host.isProgress));
  host.toggleAttribute('data-page-hidden', host.pageHidden);
  host.toggleAttribute(
    'data-instant-transitions',
    WarUITestMode.instantTransitions,
  );
}
