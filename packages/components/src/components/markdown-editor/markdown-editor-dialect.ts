import { getMessage } from './markdown-editor-messages.js';
import { formatDialectLabels } from './markdown-editor-dialect-texts.js';
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import {
  type MdDialect,
  type MdExtensionName,
  mdExtensionNames,
  mdExtensionRequires,
  mdResolveDialect,
} from './md-parse.js';
import type {
  WarMarkdownEditorExtensionName,
  WarMarkdownEditorMode,
  WarMarkdownEditorResolvedDialect,
} from './markdown-editor-types.js';
import { getDialectKey } from './markdown-editor-misc.js';
import { getFrontMatter, getOutline } from './markdown-editor-content.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { mdAstSchemaVersion } from './md-ast.js';
import { warMarkdownEditorModes } from './markdown-editor-constants.js';

/** Fires war-parse once per settled content or dialect change, debounced like the preview. */
export function applyParseSchedule(editor: MarkdownEditorHost): void {
  const internals = getMarkdownEditorInternals(editor);
  const key = `${getDialectKey(editor)}\u0000${editor.text}`;
  if (key === internals.parseKey) return;
  internals.parseKey = key;
  clearTimeout(internals.parseTimer);
  const run = (): void => {
    const doc = editor.parsed;
    editor.emit('parse', {
      durationMs: internals.parseMs,
      blocks: doc.blocks.length,
      length: editor.text.length,
      dialect: editor.dialect,
      astSchemaVersion: mdAstSchemaVersion,
    });
    for (const link of doc.autolinks) editor.emit('linkcreate', { ...link });
    const front = getFrontMatter(editor);
    const frontKey = JSON.stringify(front);
    if (internals.frontKey !== undefined && frontKey !== internals.frontKey)
      editor.emit('frontmatterchange', { frontMatter: front });
    internals.frontKey = frontKey;
    const outline = getOutline(editor);
    const outlineKey = JSON.stringify(outline);
    if (
      internals.outlineKey !== undefined &&
      outlineKey !== internals.outlineKey
    )
      editor.emit('outlinechange', { outline });
    internals.outlineKey = outlineKey;
  };
  const wait =
    editor.previewUpdate === 'debounce' || editor.previewUpdate === 'idle'
      ? Math.max(0, editor.previewDebounceMs)
      : 0;
  if (wait === 0 && !internals.ready) {
    internals.outlineKey = JSON.stringify(getOutline(editor));
    internals.frontKey = JSON.stringify(getFrontMatter(editor));
    return;
  }
  if (wait === 0) run();
  else internals.parseTimer = setTimeout(run, wait);
}

/** Dialect value for the markdown editor. */
export function resolveDialectValue(editor: MarkdownEditorHost): MdDialect {
  const internals = getMarkdownEditorInternals(editor);
  const d = mdResolveDialect(
    editor.presetName,
    editor.dialectOptions,
    editor.extensions,
  );
  if (Object.keys(internals.adTypes).length)
    d.options = {
      ...d.options,
      admonitions: {
        ...d.options.admonitions,
        types: {
          ...d.options.admonitions.types,
          ...internals.adTypes,
        },
      },
    };
  d.options = formatDialectLabels(editor, d.options);
  return d;
}

/**
 * Turns one extension on or off, or sets its options (which enables it unless enabled is false).
 * Returns false and warns for an unknown extension name.
 */
export function setExtension(
  editor: MarkdownEditorHost,
  name: WarMarkdownEditorExtensionName,
  value: boolean | Record<string, unknown>,
): boolean {
  if (!(mdExtensionNames as readonly string[]).includes(name)) {
    console.warn(
      `[war-markdown-editor] Unknown extension "${String(name)}"; ignoring setExtension().`,
    );
    return false;
  }
  editor.extensions = { ...editor.extensions, [name]: value };
  return true;
}

/** The active preset and the resolved extension map. */
export function getDialect(
  editor: MarkdownEditorHost,
): WarMarkdownEditorResolvedDialect {
  const resolved = resolveDialectValue(editor);
  const extensions = Object.fromEntries(
    mdExtensionNames.map((n) => [n, resolved[n]]),
  ) as Record<MdExtensionName, boolean>;
  return {
    preset: editor.presetName,
    extensions,
    enabled: mdExtensionNames.filter((n) => extensions[n]),
    implied: mdExtensionNames.filter(
      (n) =>
        !extensions[n] &&
        mdExtensionNames.some(
          (m) => extensions[m] && mdExtensionRequires[m]?.includes(n),
        ),
    ),
    options: resolved.options,
  };
}

/** Sync dialect for the markdown editor. */
export function syncDialect(editor: MarkdownEditorHost): void {
  const internals = getMarkdownEditorInternals(editor);
  const key = getDialectKey(editor);
  if (internals.announcedDialect === undefined) {
    internals.announcedDialect = key;
    return;
  }
  if (key === internals.announcedDialect) return;
  const previous = internals.announcedDialect.split('|')[0]!;
  internals.announcedDialect = key;
  const detail = getDialect(editor);
  internals.dialectAnnouncement = getMessage(
    editor,
    'dialectChanged',
    'Dialect changed to {name}',
  ).replace('{name}', detail.preset === 'gfm' ? 'GFM' : detail.preset);
  editor.emit('dialectchange', { ...detail, previous });
}

/** Allowed for the markdown editor. */
export function getAllowedModes(
  editor: MarkdownEditorHost,
): readonly WarMarkdownEditorMode[] {
  const internals = getMarkdownEditorInternals(editor);
  const list = (editor.modes ?? []).filter((m) =>
    warMarkdownEditorModes.includes(m),
  );
  if (!list.length) {
    if (editor.modes && !internals.warnedModes) {
      internals.warnedModes = true;
      console.error(
        '[war-markdown-editor] modes is empty; falling back to source.',
      );
    }
    return ['source'];
  }
  return list;
}
