export const PALETTE_MODES = [
  'modal',
  'inline',
  'popover',
  'drawer',
  'sheet',
] as const;
export const PALETTE_DENSITIES = ['compact', 'comfortable', 'spacious'] as const;
export const PALETTE_LAYOUTS = ['single', 'split'] as const;
export const PALETTE_WIDTHS = ['sm', 'md', 'lg', 'full'] as const;
export const PALETTE_BACKDROPS = ['none', 'dim', 'blur'] as const;

export type PaletteMode = (typeof PALETTE_MODES)[number];
export type PaletteModeSetting = PaletteMode | 'auto';
export type PaletteDensity = (typeof PALETTE_DENSITIES)[number];
export type PaletteLayout = (typeof PALETTE_LAYOUTS)[number];
export type PaletteWidth = (typeof PALETTE_WIDTHS)[number];
export type PaletteBackdrop = (typeof PALETTE_BACKDROPS)[number];
export type ResolvedPaletteLayoutKind = PaletteLayout | 'collapsible-preview';
export type PaletteSlot = 'header' | 'footer';

export interface PaletteLayoutConfig {
  mode: PaletteModeSetting;
  density: PaletteDensity;
  layout: PaletteLayout;
  width: PaletteWidth;
  maxHeight?: string;
  backdrop: PaletteBackdrop;
  header: boolean;
  footer: boolean;
}

export const DEFAULT_PALETTE_LAYOUT: PaletteLayoutConfig = {
  mode: 'modal',
  density: 'comfortable',
  layout: 'single',
  width: 'md',
  backdrop: 'dim',
  header: false,
  footer: false,
};

export interface LayoutFallback {
  option: 'layout' | 'width' | 'backdrop';
  requested: string;
  applied: string;
  reason: string;
}

export interface ResolvedPaletteLayout {
  mode: PaletteMode;
  density: PaletteDensity;
  layout: ResolvedPaletteLayoutKind;
  width: PaletteWidth;
  maxHeight?: string;
  backdrop: PaletteBackdrop;
  header: boolean;
  footer: boolean;
  /** Container role: inline and popover layouts are not dialogs. */
  role: 'dialog' | 'none';
  /** Ordered, non-overlapping regions that render in the layout. */
  regions: string[];
  fallbacks: LayoutFallback[];
}

/** 'auto' becomes a sheet below this viewport width (px) and a modal above it. */
export const AUTO_SHEET_MAX_WIDTH = 640;

export function resolveMode(
  mode: PaletteModeSetting,
  viewportWidth: number,
): PaletteMode {
  if (mode !== 'auto') return mode;
  return viewportWidth < AUTO_SHEET_MAX_WIDTH ? 'sheet' : 'modal';
}

/** Resolves a configuration to what actually renders, recording every fallback. */
export function resolvePaletteLayout(
  config: PaletteLayoutConfig,
  viewportWidth = 1024,
): ResolvedPaletteLayout {
  const mode = resolveMode(config.mode, viewportWidth);
  const fallbacks: LayoutFallback[] = [];

  let width = config.width;
  if (mode === 'sheet' && width !== 'full') {
    fallbacks.push({
      option: 'width',
      requested: width,
      applied: 'full',
      reason: 'A sheet always spans the full width.',
    });
    width = 'full';
  }

  let backdrop = config.backdrop;
  if ((mode === 'inline' || mode === 'popover') && backdrop !== 'none') {
    fallbacks.push({
      option: 'backdrop',
      requested: backdrop,
      applied: 'none',
      reason: `The ${mode} mode does not render a backdrop.`,
    });
    backdrop = 'none';
  }

  let layout: ResolvedPaletteLayoutKind = config.layout;
  if (config.layout === 'split') {
    if (mode === 'popover') {
      layout = 'single';
      fallbacks.push({
        option: 'layout',
        requested: 'split',
        applied: 'single',
        reason: 'A popover is too narrow for a preview pane.',
      });
    } else if (mode === 'sheet' || width === 'sm') {
      layout = 'collapsible-preview';
      fallbacks.push({
        option: 'layout',
        requested: 'split',
        applied: 'collapsible-preview',
        reason:
          mode === 'sheet'
            ? 'A sheet shows the preview as a collapsible section.'
            : 'A small width shows the preview as a collapsible section.',
      });
    }
  }

  const regions = [
    ...(config.header ? ['header'] : []),
    'input',
    'list',
    ...(layout === 'split'
      ? ['preview']
      : layout === 'collapsible-preview'
        ? ['preview-toggle', 'preview']
        : []),
    ...(config.footer ? ['footer'] : []),
  ];

  return {
    mode,
    density: config.density,
    layout,
    width,
    ...(config.maxHeight ? { maxHeight: config.maxHeight } : {}),
    backdrop,
    header: config.header,
    footer: config.footer,
    role: mode === 'inline' || mode === 'popover' ? 'none' : 'dialog',
    regions,
    fallbacks,
  };
}

/** Switching to inline mode while a nested layer is open closes that layer first. */
export function mustCloseNestedLayer(
  next: PaletteMode,
  nestedOpen: boolean,
): boolean {
  return next === 'inline' && nestedOpen;
}

/** Resolves configurations and reports resolved-mode changes (resolvedModeChange). */
export class PaletteLayoutResolver {
  private previous?: PaletteMode;

  constructor(
    private readonly onResolvedModeChange?: (detail: {
      from: PaletteMode;
      to: PaletteMode;
    }) => void,
  ) {}

  update(
    config: PaletteLayoutConfig,
    viewportWidth = 1024,
  ): ResolvedPaletteLayout {
    const resolved = resolvePaletteLayout(config, viewportWidth);
    const from = this.previous;
    this.previous = resolved.mode;
    if (from && from !== resolved.mode)
      this.onResolvedModeChange?.({ from, to: resolved.mode });
    return resolved;
  }
}

export interface PaletteDeclaration {
  attributes: Record<string, string>;
  slots: PaletteSlot[];
}

/** Serializes the requested (not the resolved) configuration. */
export function paletteConfigToDeclaration(
  config: PaletteLayoutConfig,
): PaletteDeclaration {
  return {
    attributes: {
      mode: config.mode,
      density: config.density,
      layout: config.layout,
      width: config.width,
      ...(config.maxHeight ? { 'max-height': config.maxHeight } : {}),
      backdrop: config.backdrop,
    },
    slots: [
      ...(config.header ? (['header'] as const) : []),
      ...(config.footer ? (['footer'] as const) : []),
    ],
  };
}

function pick<T extends string>(
  name: string,
  value: string | undefined,
  allowed: readonly T[],
  fallback: T,
): T {
  if (value === undefined) return fallback;
  if (!(allowed as readonly string[]).includes(value))
    throw new TypeError(`Invalid ${name}: ${value}`);
  return value as T;
}

export function paletteDeclarationToConfig(
  declaration: PaletteDeclaration,
): PaletteLayoutConfig {
  const { attributes, slots } = declaration;
  const maxHeight = attributes['max-height'];
  return {
    mode: pick(
      'mode',
      attributes.mode,
      [...PALETTE_MODES, 'auto'] as const,
      DEFAULT_PALETTE_LAYOUT.mode,
    ),
    density: pick(
      'density',
      attributes.density,
      PALETTE_DENSITIES,
      DEFAULT_PALETTE_LAYOUT.density,
    ),
    layout: pick(
      'layout',
      attributes.layout,
      PALETTE_LAYOUTS,
      DEFAULT_PALETTE_LAYOUT.layout,
    ),
    width: pick(
      'width',
      attributes.width,
      PALETTE_WIDTHS,
      DEFAULT_PALETTE_LAYOUT.width,
    ),
    ...(maxHeight ? { maxHeight } : {}),
    backdrop: pick(
      'backdrop',
      attributes.backdrop,
      PALETTE_BACKDROPS,
      DEFAULT_PALETTE_LAYOUT.backdrop,
    ),
    header: slots.includes('header'),
    footer: slots.includes('footer'),
  };
}

function escapeAttribute(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function paletteDeclarationToHtml(
  declaration: PaletteDeclaration,
  tag = 'war-command-palette',
): string {
  const attributes = Object.entries(declaration.attributes)
    .map(([name, value]) => ` ${name}="${escapeAttribute(value)}"`)
    .join('');
  const slots = declaration.slots
    .map((slot) => `\n  <div slot="${slot}"></div>`)
    .join('');
  return `<${tag}${attributes}>${slots}${slots ? '\n' : ''}</${tag}>`;
}