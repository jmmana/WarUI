/** Turns the `toolbar` property into the entries to draw. */
import type {
  WarMarkdownEditorToolbar,
  WarMarkdownEditorToolbarOptions,
} from './markdown-editor-toolbar-types.js';

export const DEFAULT_ITEMS: readonly string[] = [
  'bold',
  'italic',
  'strikethrough',
  '|',
  'heading',
  'quote',
  'code',
  'link',
  '|',
  'bulletList',
  'orderedList',
  '|',
  'undo',
  'redo',
];

/** A button, a separator or a named group of them. */
export type ToolbarEntry =
  | { kind: 'item'; id: string }
  | { kind: 'separator' }
  | { kind: 'group'; id: string; label: string; entries: ToolbarEntry[] };

/** The options behind any form of the property; undefined means no toolbar. */
export function getToolbarOptions(
  toolbar: WarMarkdownEditorToolbar | undefined,
): WarMarkdownEditorToolbarOptions | undefined {
  if (!toolbar) return undefined;
  if (toolbar === true) return {};
  if (Array.isArray(toolbar)) return { items: toolbar as readonly string[] };
  const options = toolbar as WarMarkdownEditorToolbarOptions;
  return options.visible === false ? undefined : options;
}

/** Drops separators at the ends and doubled ones. */
function getTrimmedEntries(entries: ToolbarEntry[]): ToolbarEntry[] {
  return entries.filter(
    (entry, i) =>
      entry.kind !== 'separator' ||
      (i > 0 &&
        entries[i - 1]!.kind !== 'separator' &&
        entries.slice(i + 1).some((next) => next.kind !== 'separator')),
  );
}

/** The entries of the options; unknown and repeated ids go to `warn`. */
export function getToolbarEntries(
  options: WarMarkdownEditorToolbarOptions,
  isKnown: (id: string) => boolean,
  warn: (id: string, reason: 'unknown' | 'duplicate') => void,
): ToolbarEntry[] {
  const seen = new Set<string>();
  const parse = (items: readonly string[]): ToolbarEntry[] =>
    getTrimmedEntries(
      items.flatMap<ToolbarEntry>((id) => {
        if (id === '|') return [{ kind: 'separator' }];
        const reason = !isKnown(id)
          ? 'unknown'
          : seen.has(id)
            ? 'duplicate'
            : undefined;
        if (reason) warn(id, reason);
        seen.add(id);
        return reason ? [] : [{ kind: 'item', id }];
      }),
    );
  if (!options.groups) return parse(options.items ?? DEFAULT_ITEMS);
  const groups = options.groups.flatMap<ToolbarEntry>((group) => {
    const entries = parse(group.items);
    return entries.length
      ? [{ kind: 'group', id: group.id, label: group.label, entries }]
      : [];
  });
  return groups.flatMap((group, i) =>
    i ? [{ kind: 'separator' } as const, group] : [group],
  );
}
