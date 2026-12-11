/** Bulk command definitions, messages and selection snapshots (pure). */

export interface MultiSelectCommand {
  id: string;
  label: string;
  /** Runs with the current selection. */
  run: (selection: readonly unknown[]) => void | Promise<void>;
  enabled?: (selection: readonly unknown[]) => boolean;
  visible?: (selection: readonly unknown[]) => boolean;
  /** Shown when the command is disabled. */
  reason?: string;
}

export interface MultiSelectCommandState {
  id: string;
  label: string;
  visible: boolean;
  enabled: boolean;
  reason: string;
}

/** Evaluates predicates of each command against the selection. */
export function multiSelectCommandStates(
  commands: readonly MultiSelectCommand[],
  selection: readonly unknown[],
): readonly MultiSelectCommandState[] {
  return commands.map((c) => {
    const enabled = c.enabled ? c.enabled(selection) : true;
    return {
      id: c.id,
      label: c.label,
      visible: c.visible ? c.visible(selection) : true,
      enabled,
      reason: enabled ? '' : (c.reason ?? ''),
    };
  });
}

export type MultiSelectBulkTemplates = Partial<
  Record<Intl.LDMLPluralRule, string>
>;

/** Plural-aware, number-formatted message: templates use {n}. Falls back to `other`, then to the count. */
export function multiSelectBulkMessage(
  count: number,
  templates: MultiSelectBulkTemplates,
  locale = 'en',
): string {
  const rule = new Intl.PluralRules(locale).select(count);
  const tpl = templates[rule] ?? templates.other ?? '{n}';
  return tpl.replace('{n}', new Intl.NumberFormat(locale).format(count));
}

/** Serializes a selection (plus optional remote descriptor) for storage. */
export function multiSelectSnapshot(
  values: readonly unknown[],
  descriptor?: Record<string, unknown>,
): string {
  return JSON.stringify({
    v: 1,
    values,
    ...(descriptor ? { descriptor } : {}),
  });
}

/** Restores a snapshot; returns undefined when the text is not a valid snapshot. */
export function multiSelectRestore(
  text: string,
):
  | { values: readonly unknown[]; descriptor?: Record<string, unknown> }
  | undefined {
  try {
    const p = JSON.parse(text) as {
      v?: number;
      values?: unknown;
      descriptor?: Record<string, unknown>;
    };
    if (p.v !== 1 || !Array.isArray(p.values)) return undefined;
    return {
      values: p.values as unknown[],
      ...(p.descriptor ? { descriptor: p.descriptor } : {}),
    };
  } catch {
    return undefined;
  }
}
