export type Capability =
  | 'popover'
  | 'anchorPositioning'
  | 'elementInternals'
  | 'constructableStylesheets'
  | 'visualViewport';

export const CAPABILITIES: readonly Capability[] = [
  'popover',
  'anchorPositioning',
  'elementInternals',
  'constructableStylesheets',
  'visualViewport',
];

export interface CapabilityReport {
  detected: boolean;
  /** `native` uses the platform feature; `fallback` uses the portable strategy. */
  active: 'native' | 'fallback';
}

const forced = new Set<Capability>();

/** Forces a fallback per capability. For documentation and tests only. */
export function forceFallback(list: readonly Capability[]): void {
  forced.clear();
  for (const c of list) forced.add(c);
}

function detect(cap: Capability, win: Window | undefined): boolean {
  const w = win as (Window & typeof globalThis) | undefined;
  switch (cap) {
    case 'popover':
      return !!w && 'showPopover' in w.HTMLElement.prototype;
    case 'anchorPositioning':
      return !!w?.CSS?.supports?.('anchor-name: --a');
    case 'elementInternals':
      return !!w && 'attachInternals' in w.HTMLElement.prototype;
    case 'constructableStylesheets':
      return !!w && 'adoptedStyleSheets' in w.Document.prototype;
    default:
      return !!w && 'visualViewport' in w;
  }
}

/** Whether the native feature is present and not forced off. */
export function supports(
  cap: Capability,
  win: Window | undefined = globalThis.window,
): boolean {
  return !forced.has(cap) && detect(cap, win);
}

/** What the current browser offers and which strategy is active for each feature. */
export function getPlatformCapabilities(
  win: Window | undefined = globalThis.window,
): Record<Capability, CapabilityReport> {
  const out = {} as Record<Capability, CapabilityReport>;
  for (const cap of CAPABILITIES)
    out[cap] = {
      detected: detect(cap, win),
      active: supports(cap, win) ? 'native' : 'fallback',
    };
  return out;
}

/** Desktop browsers the combo box is tested on, with their minimum versions. */
export const SUPPORTED_BROWSERS = [
  { name: 'Chrome', min: 111 },
  { name: 'Edge', min: 111 },
  { name: 'Firefox', min: 115 },
  { name: 'Safari', min: 16 },
] as const;
