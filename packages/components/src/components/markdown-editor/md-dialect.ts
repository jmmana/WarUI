import {
  type MdFrontMatterFormat,
  type MdFrontMatterParser,
} from './md-frontmatter.js';

/** Per-extension options; an extension is enabled by giving options unless `enabled` is false. */
export interface MdExtOptionMap {
  strikethrough: { singleTilde: boolean };
  taskLists: { interactive: boolean };
  autolinks: { protocols: string[] };
  footnotes: { idPrefix: string; sectionLabel: string; backLabel?: string };
  definitionLists: { tight: boolean };
  abbreviations: { globals: Record<string, string> };
  containers: { unknown: 'div' | 'paragraph' | 'strip' };
  admonitions: {
    types: Record<string, { label: string; icon: string }>;
    syntax: 'both' | 'container' | 'quote';
  };
  frontMatter: {
    formats: MdFrontMatterFormat[];
    parser?: MdFrontMatterParser;
  };
  tables: {
    alignmentMode: 'class' | 'attribute' | 'style';
    scrollable: boolean;
    label: string;
  };
}

export type MdExtensionConfig = {
  [K in keyof MdExtOptionMap]?:
    boolean | (Partial<MdExtOptionMap[K]> & { enabled?: boolean });
} & Partial<Record<MdExtensionName, boolean | { enabled?: boolean }>>;

export const mdDefaultOptions: MdExtOptionMap = {
  strikethrough: { singleTilde: false },
  taskLists: { interactive: false },
  autolinks: { protocols: ['http', 'https'] },
  footnotes: { idPrefix: '', sectionLabel: 'Footnotes' },
  definitionLists: { tight: true },
  abbreviations: { globals: {} },
  containers: { unknown: 'div' },
  admonitions: {
    types: {
      note: { label: 'Note', icon: 'info' },
      tip: { label: 'Tip', icon: 'lightbulb' },
      important: { label: 'Important', icon: 'star' },
      warning: { label: 'Warning', icon: 'alert' },
      caution: { label: 'Caution', icon: 'alert' },
      danger: { label: 'Danger', icon: 'octagon' },
      info: { label: 'Info', icon: 'info' },
    },
    syntax: 'both',
  },
  frontMatter: { formats: ['yaml', 'toml'] },
  tables: { alignmentMode: 'class', scrollable: true, label: 'Table' },
};

export interface MdDialect {
  options: MdExtOptionMap;
  tables: boolean;
  strikethrough: boolean;
  taskLists: boolean;
  autolinks: boolean;
  footnotes: boolean;
  definitionLists: boolean;
  abbreviations: boolean;
  containers: boolean;
  admonitions: boolean;
  frontMatter: boolean;
  math: boolean;
  emoji: boolean;
  headingIds: boolean;
}

export type MdPreset = 'commonmark' | 'gfm' | 'extended';

export const OFF: MdDialect = {
  options: mdDefaultOptions,
  tables: false,
  strikethrough: false,
  taskLists: false,
  autolinks: false,
  footnotes: false,
  definitionLists: false,
  abbreviations: false,
  containers: false,
  admonitions: false,
  frontMatter: false,
  math: false,
  emoji: false,
  headingIds: true,
};

export const mdPresets: Record<MdPreset, MdDialect> = {
  commonmark: { ...OFF },
  gfm: {
    ...OFF,
    tables: true,
    strikethrough: true,
    taskLists: true,
    autolinks: true,
    footnotes: true,
  },
  extended: {
    options: mdDefaultOptions,
    tables: true,
    strikethrough: true,
    taskLists: true,
    autolinks: true,
    footnotes: true,
    definitionLists: true,
    abbreviations: true,
    containers: true,
    admonitions: true,
    frontMatter: true,
    math: false,
    emoji: false,
    headingIds: true,
  },
};

/** Resolves a preset name case-insensitively; unknown names are undefined. */
export function parseMarkdownPreset(name: unknown): MdPreset | undefined {
  const key = typeof name === 'string' ? name.trim().toLowerCase() : '';
  return Object.hasOwn(mdPresets, key) ? (key as MdPreset) : undefined;
}

/** The extension flags a dialect resolves to, in the order they are documented. */
export const mdExtensionNames = [
  'tables',
  'taskLists',
  'strikethrough',
  'autolinks',
  'footnotes',
  'definitionLists',
  'admonitions',
  'frontMatter',
  'abbreviations',
  'containers',
  'math',
  'emoji',
] as const;

export type MdExtensionName = (typeof mdExtensionNames)[number];

/** Resolution order: the preset, then explicit overrides, then per-extension options. */
/** Extensions that need another one to work; enabling the first brings the second along. */
export const mdExtensionRequires: Partial<
  Record<MdExtensionName, readonly MdExtensionName[]>
> = { admonitions: ['containers'] };

/** Resolves a preset name or dialect object into a full dialect with defaults filled in. */
export function resolveMarkdownDialect(
  preset: string | undefined,
  overrides: Partial<MdDialect> | undefined,
  extensions?: MdExtensionConfig,
): MdDialect {
  const base = mdPresets[parseMarkdownPreset(preset) ?? 'commonmark'];
  const out: MdDialect = {
    ...base,
    ...overrides,
    options: { ...base.options, ...overrides?.options },
  };
  const flags = out as unknown as Record<string, unknown>;
  const options = out.options as unknown as Record<string, object>;
  for (const [name, value] of Object.entries(extensions ?? {})) {
    if (!(mdExtensionNames as readonly string[]).includes(name)) continue;
    if (typeof value === 'boolean') flags[name] = value;
    else if (value && typeof value === 'object') {
      const { enabled, ...rest } = value;
      flags[name] = enabled ?? true;
      if (name in options) options[name] = { ...options[name], ...rest };
    }
  }
  return out;
}

export { parseMarkdownPreset as mdPresetName };

export { resolveMarkdownDialect as mdResolveDialect };
