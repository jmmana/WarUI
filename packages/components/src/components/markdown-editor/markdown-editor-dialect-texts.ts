import {
  mdDefaultOptions,
  type MdDialect,
  type MdExtOptionMap,
} from './md-dialect.js';
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { getMessage } from './markdown-editor-messages.js';

type AdmonitionTypes = MdExtOptionMap['admonitions']['types'];

/** Translates the built-in admonition titles the app has not replaced. */
function formatAdmonitionTitles(
  editor: MarkdownEditorHost,
  types: AdmonitionTypes,
): AdmonitionTypes {
  const built = mdDefaultOptions.admonitions.types;
  return Object.fromEntries(
    Object.entries(types).map(([kind, type]) => [
      kind,
      type.label === built[kind]?.label
        ? { ...type, label: getMessage(editor, kind, type.label) }
        : type,
    ]),
  );
}

/** Translates the dialect's built-in labels; labels set by the app stay. */
export function formatDialectLabels(
  editor: MarkdownEditorHost,
  options: MdDialect['options'],
): MdDialect['options'] {
  const built = mdDefaultOptions;
  const translate = (key: string, value: string, english: string): string =>
    value === english ? getMessage(editor, key, english) : value;
  return {
    ...options,
    footnotes: {
      backLabel: getMessage(editor, 'footnoteBack', 'Back to reference'),
      ...options.footnotes,
      sectionLabel: translate(
        'footnotes',
        options.footnotes.sectionLabel,
        built.footnotes.sectionLabel,
      ),
    },
    tables: {
      ...options.tables,
      label: translate('table', options.tables.label, built.tables.label),
    },
    admonitions: {
      ...options.admonitions,
      types: formatAdmonitionTitles(editor, options.admonitions.types),
    },
  };
}
