/* ---- warnings catalogue ---- */
export interface WarningCode {
  code: string;
  match: RegExp;
  condition: string;
  fix: string;
}

export const WARNING_CODES: readonly WarningCode[] = [
  {
    code: 'WCP-W001',
    match: /Invalid adaptiveRules/,
    condition: 'adaptiveRules is not a valid rule list',
    fix: 'Pass an array of { query, mode } rules.',
  },
  {
    code: 'WCP-W002',
    match: /Custom trigger must render a focusable control/,
    condition: 'The custom trigger has no focusable element',
    fix: 'Render a button or anchor in the trigger slot.',
  },
  {
    code: 'WCP-W003',
    match: /Incompatible slider position/,
    condition: 'sliderPosition does not fit the orientation',
    fix: 'Use top/bottom for horizontal and start/end for vertical sliders.',
  },
  {
    code: 'WCP-W004',
    match: /Empty panels fall back/,
    condition: 'panels is an empty list',
    fix: 'List at least one panel.',
  },
  {
    code: 'WCP-W005',
    match: /Duplicate panels are ignored/,
    condition: 'panels contains the same panel twice',
    fix: 'Remove the duplicate entry.',
  },
  {
    code: 'WCP-W006',
    match: /Alpha is disabled/,
    condition: 'An alpha panel was requested while showAlpha is off',
    fix: 'Set showAlpha or remove the alpha panel.',
  },
  {
    code: 'WCP-W007',
    match: /stored custom swatch/,
    condition: 'A persisted custom swatch is not a valid color',
    fix: 'Clear the stored swatches or migrate them.',
  },
  {
    code: 'WCP-W008',
    match: /swatchSize below 12/,
    condition: 'swatchSize is smaller than the 12px minimum',
    fix: 'Use 12 or more.',
  },
  {
    code: 'WCP-W009',
    match: /Portal target .* was not found/,
    condition: 'portalTarget does not match an element',
    fix: 'Create the target before opening or use viewport.',
  },
  {
    code: 'WCP-W010',
    match: /No accessible name/,
    condition: 'The picker has no label or aria-label',
    fix: 'Add a label, aria-label or aria-labelledby.',
  },
  {
    code: 'WCP-W011',
    match: /Deprecated option/,
    condition: 'A deprecated option alias was used',
    fix: 'Use the replacement named in the message.',
  },
];

export function codeFor(message: string): string {
  return WARNING_CODES.find((w) => w.match.test(message))?.code ?? 'WCP-W000';
}


/* ---- lifecycle ---- */
export interface Deprecation {
  name: string;
  replacement: string;
  since: string;
  removeIn: string;
}

export const DEPRECATIONS: readonly Deprecation[] = [
  {
    name: 'usePointerCapture',
    replacement: 'capturePointer',
    since: '0.2.0',
    removeIn: '1.0.0',
  },
  {
    name: 'wheelEnabled',
    replacement: 'wheelAdjust',
    since: '0.2.0',
    removeIn: '1.0.0',
  },
];

export const EXPERIMENTAL: readonly string[] = [
  'prewarm',
  'geometryCache',
  'instrumentation',
  'cloneState',
];

export interface ChangelogEntry {
  version: string;
  date: string;
  category: 'added' | 'changed' | 'deprecated' | 'removed' | 'fixed';
  breaking: boolean;
  text: string;
  link?: string;
}

export const CHANGELOG: readonly ChangelogEntry[] = [
  {
    version: '0.2.0',
    date: '2026-12-13',
    category: 'added',
    breaking: false,
    text: 'Pointer interaction, popover positioning, render strategies and integration helpers.',
    link: 'https://github.com/jmmana/warui/pull/3766',
  },
  {
    version: '0.2.0',
    date: '2026-12-13',
    category: 'deprecated',
    breaking: false,
    text: 'usePointerCapture and wheelEnabled are deprecated aliases.',
    link: 'https://github.com/jmmana/warui/pull/3766',
  },
  {
    version: '0.1.0',
    date: '2026-11-30',
    category: 'added',
    breaking: false,
    text: 'First release of the color picker foundation.',
  },
];

export interface DocsVersion {
  version: string;
  supportedUntil: string;
}

export const DOCS_VERSIONS: readonly DocsVersion[] = [
  { version: '0.2.0', supportedUntil: '2027-12-31' },
  { version: '0.1.0', supportedUntil: '2027-03-31' },
];

export function isSupported(version: string, now: Date): boolean {
  const v = DOCS_VERSIONS.find((d) => d.version === version);
  return !!v && now.getTime() <= new Date(v.supportedUntil).getTime();
}

export const versionedPath = (version: string, path: string): string =>
  `/v${version}${path}`;
