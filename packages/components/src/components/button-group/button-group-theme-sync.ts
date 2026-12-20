import type { ButtonGroupHost } from './button-group-host.js';
import {
  type WarButtonGroupResolvedTheme,
  resolveButtonGroupTheme,
  inheritedButtonGroupDensity,
  type WarButtonGroupState,
  BUTTON_GROUP_STATES,
  type WarButtonGroupTheme,
  inheritedDataThemeOnly,
  createTheme,
  fontScale as buildFontScale,
  sanitizeCssValue,
  definePalette,
  type WarButtonGroupPaletteName,
  buttonGroupPaletteScale,
  installButtonGroupThemeSheet,
} from './button-group-theming.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { syncStateAttributes } from '../../base/states.js';
import { buttons } from './button-group-layout-state.js';

/** Computes resolvedTheme for WarButtonGroup. */
export function resolvedTheme(
  host: ButtonGroupHost,
): WarButtonGroupResolvedTheme {
  const view = host.ownerDocument.defaultView;
  const prefersDark =
    view?.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  return resolveButtonGroupTheme(host, host.theme ?? 'auto', prefersDark);
}
/** Computes resolvedDensity for WarButtonGroup. */
export function resolvedDensity(
  host: ButtonGroupHost,
): 'compact' | 'comfortable' | 'spacious' {
  return (
    host.density ??
    inheritedButtonGroupDensity(host) ??
    WarUIConfig.get().density ??
    'comfortable'
  );
}
/** Computes states for WarButtonGroup. */
export function states(host: ButtonGroupHost): readonly WarButtonGroupState[] {
  const active: Record<WarButtonGroupState, boolean> = {
    hovered: host.stateHovered,
    selected: host.current().length > 0 || host.pressedValues.length > 0,
    focused: host.stateFocused,
    disabled: host.disabled || host.disabledByForm,
    loading:
      host.loading ||
      host.pending.size > 0 ||
      host.buttons().some((button) => button.hasAttribute('loading')),
    empty: host.buttons().filter((button) => !button.hidden).length === 0,
  };
  return BUTTON_GROUP_STATES.filter((name) => active[name]);
}
/** Executes syncTheme for WarButtonGroup. */
export function syncTheme(host: ButtonGroupHost): void {
  const explicit: WarButtonGroupTheme = host.theme ?? 'auto';
  if (explicit !== 'auto') {
    host.setAttribute('data-war-theme', explicit);
    host.themeApplied = true;
    if (host.regionThemeApplied) {
      host.removeAttribute('data-region-theme');
      host.regionThemeApplied = false;
    }
  } else {
    if (host.themeApplied) {
      host.removeAttribute('data-war-theme');
      host.themeApplied = false;
    }
    const inherited = inheritedDataThemeOnly(host);
    if (inherited) {
      host.setAttribute('data-region-theme', inherited);
      host.regionThemeApplied = true;
    } else if (host.regionThemeApplied) {
      host.removeAttribute('data-region-theme');
      host.regionThemeApplied = false;
    }
  }
  const density =
    host.density ??
    inheritedButtonGroupDensity(host) ??
    WarUIConfig.get().density;
  if (density) host.setAttribute('data-density', density);
  else host.removeAttribute('data-density');
}
/** Executes syncStates for WarButtonGroup. */
export function syncStates(host: ButtonGroupHost): void {
  syncStateAttributes(host, host.internals, host.states, BUTTON_GROUP_STATES);
}
/** Executes syncCustomStyles for WarButtonGroup. */
export function syncCustomStyles(host: ButtonGroupHost): void {
  const { hasCustomPalette, buttons, desired, paletteRules }: { hasCustomPalette: boolean; buttons: HTMLElement[]; desired: Map<string, string>; paletteRules: string[]; } = computeDesired(host);
  if (host.palette || hasCustomPalette) {
    try {
      const { scaled, nextPaletteButtons } = computeSpec(hasCustomPalette, host, buttons, desired);
      buttons.forEach((button, index) => {
        const entry = scaled.entries[index];
        if (!entry) return;
        nextPaletteButtons.add(button);
        const slotIndex = String(index + 1);
        button.setAttribute('data-war-group-palette-index', slotIndex);
        if (!button.querySelector(':scope > [slot="start"]')) {
          let cue = button.querySelector<HTMLElement>(
            ':scope > [data-war-group-palette-cue]',
          );
          if (!cue) {
            cue = button.ownerDocument.createElement('span');
            cue.setAttribute('data-war-group-palette-cue', '');
            cue.setAttribute('slot', 'start');
            cue.setAttribute('aria-hidden', 'true');
            button.append(cue);
          }
          if (cue.textContent !== entry.marker) cue.textContent = entry.marker;
        }
        handleNonce(host, paletteRules, slotIndex, entry, button);
      });
      host.paletteButtons = nextPaletteButtons;
    } catch {
      host.removeAttribute('data-palette-active');
      host.paletteButtons.clear();
    }
  } else {
    host.removeAttribute('data-palette-active');
    host.paletteButtons.clear();
  }

  if (host.nonce) {
    computeBlocks(host, desired, paletteRules);
    return;
  }

  computeTipEl(host, desired);
}

/** Computes spec for syncCustomStyles. */
function computeSpec(hasCustomPalette: boolean, host: ButtonGroupHost, buttons: HTMLElement[], desired: Map<string, string>) {
  const spec = hasCustomPalette
    ? definePalette('categorical', host.customPalette!)
    : (host.palette as WarButtonGroupPaletteName);
  const scaled = buttonGroupPaletteScale(
    spec,
    buttons.length,
    host.resolvedTheme
  );
  for (const [k, v] of Object.entries(scaled.tokens)) desired.set(k, v);
  host.setAttribute('data-palette-active', '');
  const nextPaletteButtons = new Set<HTMLElement>();
  return { scaled, nextPaletteButtons };
}

/** Handles nonce for syncCustomStyles. */
function handleNonce(host: ButtonGroupHost, paletteRules: string[], slotIndex: string, entry: { background: string; foreground: string; marker: string; token: string; }, button: HTMLElement) {
  if (host.nonce) {
    paletteRules.push(
      `::slotted(war-button[data-war-group-palette-index='${slotIndex}']) { --war-button-background: var(${entry.token}); --war-button-border: var(${entry.token}); --war-button-foreground: ${entry.foreground}; }`
    );
  } else {
    button.style.setProperty(
      '--war-button-background',
      `var(${entry.token})`
    );
    button.style.setProperty(
      '--war-button-border',
      `var(${entry.token})`
    );
    button.style.setProperty('--war-button-foreground', entry.foreground);
  }
}

/** Computes tip el for syncCustomStyles. */
function computeTipEl(host: ButtonGroupHost, desired: Map<string, string>) {
  host.cspShadowDisposer?.();
  host.cspShadowDisposer = undefined;
  for (const old of host.appliedHostVars) {
    if (!desired.has(old)) {
      host.style.removeProperty(old);
      host.appliedHostVars.delete(old);
    }
  }
  for (const [k, v] of desired) {
    if (host.style.getPropertyValue(k) !== v) host.style.setProperty(k, v);
    host.appliedHostVars.add(k);
  }
  const tipEl = host.shadowRoot?.querySelector<HTMLElement>('[part="tooltip"]');
  if (tipEl) {
    if (host.tip) {
      tipEl.style.left = `${host.tip.x}px`;
      tipEl.style.top = `${host.tip.y}px`;
    } else {
      tipEl.style.removeProperty('left');
      tipEl.style.removeProperty('top');
    }
  }
}

/** Computes blocks for syncCustomStyles. */
function computeBlocks(host: ButtonGroupHost, desired: Map<string, string>, paletteRules: string[]) {
  if (host.stickyOffset !== 0) {
    desired.set('--war-button-group-offset', `${host.stickyOffset}px`);
  }
  for (const old of host.appliedHostVars) host.style.removeProperty(old);
  host.appliedHostVars.clear();

  const blocks: string[] = [];
  if (desired.size > 0) {
    const decls = [...desired.entries()]
      .map(([k, v]) => `${k}: ${v};`)
      .join(' ');
    blocks.push(`:host { ${decls} }`);
  }
  if (host.tip) {
    blocks.push(
      `[part='tooltip'] { left: ${host.tip.x}px; top: ${host.tip.y}px; }`
    );
  }
  if (host.indicatorVars) {
    blocks.push(
      `[part='indicator'] { --war-indicator-x: ${host.indicatorVars.x}; --war-indicator-y: ${host.indicatorVars.y}; --war-indicator-w: ${host.indicatorVars.w}; --war-indicator-h: ${host.indicatorVars.h}; }`
    );
  }
  blocks.push(...paletteRules);
  host.cspShadowDisposer?.();
  host.cspShadowDisposer = undefined;
  if (blocks.length > 0 && host.shadowRoot) {
    host.cspShadowDisposer = installButtonGroupThemeSheet(blocks.join('\n'), {
      target: host.shadowRoot,
      nonce: host.nonce,
      id: 'shadow',
    });
  }
}

/** Computes desired for syncCustomStyles. */
function computeDesired(host: ButtonGroupHost) {
  const desired = new Map<string, string>();
  if (host.brand?.color) {
    try {
      const built = createTheme(host.brand);
      for (const [k, v] of Object.entries(built.tokens)) desired.set(k, v);
    } catch {
      // Invalid brand input is ignored during live rendering.
    }
  }
  if (host.fontScale !== 1) {
    for (const [k, v] of Object.entries(buildFontScale(host.fontScale))) {
      desired.set(k, v);
    }
  }
  if (host.tokens) {
    for (const [key, raw] of Object.entries(host.tokens)) {
      if (!key.startsWith('--war-')) continue;
      const safe = sanitizeCssValue(raw);
      if (safe) desired.set(key, safe);
    }
  }

  const buttons = host.buttons();
  for (const old of host.paletteButtons) {
    if (!buttons.includes(old) ||
      (!host.palette && !host.customPalette?.length)) {
      old.removeAttribute('data-war-group-palette-index');
      old.querySelector(':scope > [data-war-group-palette-cue]')?.remove();
      if (!host.nonce) {
        old.style.removeProperty('--war-button-background');
        old.style.removeProperty('--war-button-foreground');
        old.style.removeProperty('--war-button-border');
      }
    }
  }

  const paletteRules: string[] = [];
  const hasCustomPalette = Boolean(
    host.customPalette && host.customPalette.length > 0
  );
  return { hasCustomPalette, buttons, desired, paletteRules };
}
