import { unsafeCSS } from 'lit';
import type { CSSResult, CSSResultGroup } from 'lit';
import type { PivotGridHost } from './pivot-grid-host.js';
import { auditStyles, densitySpecs, effectiveTheme, exportDtcg, partsFor, pivotLayerName, pivotParts, pivotTokenNames, pivotTokens, resolveThemeTokens, wrapInLayer } from './pivot-theme.js';
import type { WarPivotGridDensity, WarPivotGridStyleAudit } from './pivot-theme.js';

/** Executes systemPref for WarPivotGrid. */
export function handleSystemPref(host: PivotGridHost, q: string): boolean {
  return typeof matchMedia === 'function' && matchMedia(q).matches === true;
}

/** Executes getEffectiveTheme for WarPivotGrid. */
export function getEffectiveTheme(host: PivotGridHost): string {
  return effectiveTheme(
    host.theme,
    host.systemPref('(prefers-color-scheme: dark)'),
    host.systemPref('(prefers-contrast: more)'),
  );
}

/** Executes paintTheme for WarPivotGrid. */
export function handlePaintTheme(host: PivotGridHost): void {
  const theme = host.getEffectiveTheme();
  const set = (n: string, v: string | undefined) => {
    if (v === undefined) host.removeAttribute(n);
    else host.setAttribute(n, v);
  };
  const st = host.styling;
  set('data-war-theme', theme);
  set('data-density', host.density ?? host.a11y?.density);
  set('data-zebra', st?.zebra ? '' : undefined);
  set('data-unstyled', st?.unstyled ? '' : undefined);
  set('data-motion', st?.motion ?? 'auto');
  for (const n of host.themeTokenNames) host.style.removeProperty(n);
  host.themeTokenNames = [];
  for (const [k, v] of Object.entries(resolveThemeTokens(theme) ?? {})) {
    if (!k.startsWith('--')) continue;
    host.style.setProperty(k, v);
    host.themeTokenNames.push(k);
  }
  for (const [k, v] of host.tokenOverrides) host.style.setProperty(k, v);
  host.paintHooks();
}

/** Executes paintHooks for WarPivotGrid. */
export function handlePaintHooks(host: PivotGridHost): void {
  const root = host.shadowRoot;
  if (!root) return;
  const st = host.styling;
  const added =
    /^(total-cell|grand-total-cell|total-header|grand-total-header|level-\d+)$/;
  for (const el of root.querySelectorAll<HTMLElement>('th, td')) {
    const isHead = el.tagName === 'TH' && !!el.closest('thead');
    const kind =
      el.tagName === 'TD' || isHead ? el.dataset['kind'] : el.dataset['kind'];
    const parts = new Set(
      (el.getAttribute('part') ?? '')
        .split(/\s+/)
        .filter((p) => p && !added.test(p)),
    );
    for (const p of partsFor(
      el.tagName,
      kind,
      isHead ? 'columnheader' : el.getAttribute('role'),
    ))
      parts.add(p);
    if (el.tagName === 'TH' && !isHead && el.dataset['depth'])
      parts.add(`level-${el.dataset['depth']}`);
    if (parts.size) el.setAttribute('part', [...parts].join(' '));
    for (const c of host.hookClasses) el.classList.remove(c);
    if (!st) continue;
    const add = (c: string | undefined) => {
      for (const x of (c ?? '').split(/\s+/).filter(Boolean)) {
        el.classList.add(x);
        host.hookClasses.add(x);
      }
    };
    for (const p of parts) add(st.classes?.[p]);
    if (el.tagName === 'TH' && !isHead)
      add(st.levelClasses?.[Number(el.dataset['depth'])]);
    if (el.tagName === 'TD')
      add(st.measureClasses?.[el.dataset['measure'] ?? '']);
  }
}

/** Executes setTheme for WarPivotGrid. */
export function setTheme(host: PivotGridHost, name: string): string {
  const previous = host.theme;
  if (previous === name) return host.getEffectiveTheme();
  host.theme = name;
  host.paintTheme();
  host.emit('theme-change', {
    previous,
    next: name,
    effective: host.getEffectiveTheme(),
  });
  return host.getEffectiveTheme();
}

/** Executes setToken for WarPivotGrid. */
export function setToken(host: PivotGridHost, name: string, value: string): boolean {
  if (!pivotTokenNames.includes(name)) return false;
  host.tokenOverrides.set(name, value);
  host.style.setProperty(name, value);
  return true;
}

/** Executes resetTokens for WarPivotGrid. */
export function handleResetTokens(host: PivotGridHost, name?: string): void {
  if (name) {
    host.tokenOverrides.delete(name);
    host.style.removeProperty(name);
  } else {
    for (const n of host.tokenOverrides.keys()) host.style.removeProperty(n);
    host.tokenOverrides.clear();
  }
  host.paintTheme();
}

/** Executes getResolvedTokens for WarPivotGrid. */
export function getResolvedTokens(host: PivotGridHost): Record<string, string> {
  const cs =
    typeof getComputedStyle === 'function' ? getComputedStyle(host) : null;
  const out: Record<string, string> = {};
  for (const tk of pivotTokens)
    out[tk.name] =
      host.style.getPropertyValue(tk.name).trim() ||
      cs?.getPropertyValue(tk.name).trim() ||
      tk.fallback;
  return out;
}

/** Executes getStylingContract for WarPivotGrid. */
export function getStylingContract(host: PivotGridHost): { documented: string[]; present: string[]; layer: string; } {
  const present = new Set<string>();
  for (const el of host.shadowRoot?.querySelectorAll('[part]') ?? [])
    for (const p of (el.getAttribute('part') ?? '').split(/\s+/))
      if (p) present.add(p);
  return {
    documented: [...pivotParts],
    present: [...present],
    layer: pivotLayerName,
  };
}

/** Executes getDensity for WarPivotGrid. */
export function getDensity(host: PivotGridHost): { density: WarPivotGridDensity; minRowHeight: number } {
  const d = host.density ?? host.a11y?.density ?? 'standard';
  return { density: d, minRowHeight: densitySpecs[d].minRowHeight };
}

/** Executes auditStyles for WarPivotGrid. */
export function handleAuditStyles(host: PivotGridHost): WarPivotGridStyleAudit {
  const root = host.shadowRoot;
  return root
    ? auditStyles(root, root.adoptedStyleSheets?.length ?? 0)
    : {
        inlineStyleAttributes: 0,
        styleElements: 0,
        adoptedSheets: 0,
        cspSafe: true,
      };
}

/** Executes exportDesignTokens for WarPivotGrid. */
export function formatExportDesignTokens(host: PivotGridHost) {
  return exportDtcg(host.getResolvedTokens());
}

export const getComputedDir = (el: Element): string => {
  try {
    return getComputedStyle(el).direction;
  } catch {
    return 'ltr';
  }
};

export function layerStyles(group: CSSResultGroup): CSSResult[] {
  if (Array.isArray(group))
    return (group as CSSResultGroup[]).flatMap((g) => layerStyles(g));
  const text = (group as { cssText?: string }).cssText;
  return text ? [unsafeCSS(wrapInLayer(text))] : [];
}
