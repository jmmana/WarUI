/** Accessibility helpers for WarCopyButton: keymap, descriptions, change summaries and alternatives. */

export const ANNOUNCE_LEVELS = ['off', 'brief', 'verbose'] as const;
export type WarCopyAnnounceLevel = (typeof ANNOUNCE_LEVELS)[number];

export const TEXT_ALTERNATIVES = ['none', 'assistive', 'visible'] as const;
export type WarCopyTextAlternative = (typeof TEXT_ALTERNATIVES)[number];

export const MOTIONS = ['auto', 'reduce', 'full'] as const;
export type WarCopyMotion = (typeof MOTIONS)[number];

export const ITEM_ROLES = [
  'button',
  'menuitem',
  'option',
  'radio',
  'tab',
] as const;
export type WarCopyItemRole = (typeof ITEM_ROLES)[number];

export interface WarCopyKeymapEntry {
  readonly key: string;
  readonly action: 'copy' | 'dismiss';
  readonly description: string;
}

export interface WarCopyKeyboardAlternative {
  readonly pointer: string;
  readonly keys: readonly string[];
  readonly label: string;
}

export interface WarCopyItemState {
  readonly name: string;
  readonly value: string;
  readonly state: 'idle' | 'success' | 'error';
  readonly disabled: boolean;
  readonly busy: boolean;
  readonly position: number | null;
  readonly size: number | null;
  readonly role: string;
}

export interface WarCopyA11ySnapshot {
  readonly name: string;
  readonly valueText: string;
  readonly valueLength: number;
  readonly state: 'idle' | 'success' | 'error';
  readonly disabled: boolean;
  readonly loading: boolean;
  readonly count: number;
}

export type CopyTranslateFn = (
  key: string,
  values?: Record<string, string | number>,
) => string;

/** Keys the copy button handles, avoiding browser and IME conflicts. */
export const COPY_BUTTON_KEYMAP: readonly WarCopyKeymapEntry[] = [
  {
    key: 'Enter',
    action: 'copy',
    description: 'Copy the target content to the clipboard',
  },
  {
    key: ' ',
    action: 'copy',
    description: 'Copy the target content to the clipboard',
  },
  {
    key: 'Escape',
    action: 'dismiss',
    description: 'Dismiss the tooltip, feedback or manual copy prompt',
  },
] as const;

const MAX_LISTED_CHANGES = 4;

/** Maps a keyboard event to a button action while leaving browser shortcuts, held keys and IME alone. */
export function resolveKeyAction(
  event: KeyboardEvent,
): 'copy' | 'dismiss' | null {
  if (
    event.repeat ||
    event.isComposing ||
    event.keyCode === 229 ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    event.shiftKey
  ) {
    return null;
  }
  if (event.key === 'Enter' || event.key === ' ') return 'copy';
  if (event.key === 'Escape') return 'dismiss';
  return null;
}

/** Resolves space-separated element IDs in the host's root (or document) into readable text. */
export function resolveIdListText(
  root: Node | null,
  doc: Document,
  ids: string | null,
): string {
  if (!ids) return '';
  const queryRoot =
    root && 'getElementById' in root
      ? (root as Document | ShadowRoot)
      : doc;
  const parts: string[] = [];
  for (const raw of ids.trim().split(/\s+/)) {
    if (!raw) continue;
    const found =
      queryRoot.getElementById?.(raw) ?? doc.getElementById(raw);
    const text = found?.textContent?.trim();
    if (text) parts.push(text);
  }
  return parts.join(' ');
}

/** Validates item position and set size from host ARIA attributes or properties. */
export function resolveItemPosition(
  posAttr: string | null,
  sizeAttr: string | null,
  propPos: number | undefined,
  propSize: number | undefined,
): { position: number | null; size: number | null } {
  const parse = (raw: string | null, fallback: number | undefined) => {
    if (raw !== null && raw.trim() !== '') {
      const n = Number(raw);
      return Number.isInteger(n) ? n : null;
    }
    return typeof fallback === 'number' && Number.isInteger(fallback)
      ? fallback
      : null;
  };
  const position = parse(posAttr, propPos);
  const size = parse(sizeAttr, propSize);
  if (position === null || position < 1) return { position: null, size: null };
  if (size !== null && (size < 1 || position > size))
    return { position: null, size: null };
  return { position, size };
}

/** Summarises the button's name, content/format, status, count and position as readable text. */
export function computeTextAlternative(
  input: {
    readonly name: string;
    readonly valuePreview: string;
    readonly sensitive: boolean;
    readonly format: string;
    readonly state: 'idle' | 'success' | 'error';
    readonly blocked: boolean;
    readonly loading: boolean;
    readonly reasonText: string;
    readonly count: number;
    readonly showCount: boolean;
    readonly position: number | null;
    readonly size: number | null;
  },
  t: CopyTranslateFn,
): string {
  const segments: string[] = [];
  if (input.name) segments.push(input.name);
  if (input.sensitive) {
    segments.push(t('copyButtonContentSensitive'));
  } else if (input.format === 'image') {
    segments.push(t('copyButtonContentImage'));
  } else if (input.valuePreview) {
    segments.push(
      t('copyButtonContentPreview', { preview: input.valuePreview }),
    );
  } else {
    segments.push(t('copyButtonContentEmpty'));
  }

  let status: string;
  if (input.loading) status = t('copyButtonStateLoading');
  else if (input.state === 'success') status = t('copyButtonStateSuccess');
  else if (input.state === 'error') status = t('copyButtonStateError');
  else if (input.blocked)
    status = input.reasonText || t('copyButtonStateDisabled');
  else status = t('copyButtonStateIdle');
  segments.push(status);

  if (input.showCount && input.count > 0) {
    segments.push(t('copyButtonCount', { count: input.count }));
  }
  if (input.position !== null && input.size !== null) {
    segments.push(
      t('copyButtonPosition', { position: input.position, size: input.size }),
    );
  }
  return segments.join('; ');
}

/** Lists every pointer action and its keyboard equivalent. */
export function buildKeyboardAlternatives(
  options: {
    readonly hasTooltip: boolean;
    readonly hasManualPrompt: boolean;
    readonly hasReveal: boolean;
  },
  t: CopyTranslateFn,
): readonly WarCopyKeyboardAlternative[] {
  const list: WarCopyKeyboardAlternative[] = [
    {
      pointer: 'click',
      keys: ['Enter', 'Space'],
      label: t('copyButtonAltClick'),
    },
  ];
  if (options.hasTooltip || options.hasReveal) {
    list.push({
      pointer: 'hover',
      keys: ['Tab'],
      label: t('copyButtonAltHover'),
    });
    list.push({
      pointer: 'leave',
      keys: ['Escape'],
      label: t('copyButtonAltLeave'),
    });
  }
  if (options.hasManualPrompt) {
    list.push({
      pointer: 'select',
      keys: ['Ctrl+C / Cmd+C', 'Escape'],
      label: t('copyButtonAltManual'),
    });
  }
  return list;
}

function stateLabel(
  state: 'idle' | 'success' | 'error',
  t: CopyTranslateFn,
): string {
  return state === 'success'
    ? t('copyButtonStateSuccess')
    : state === 'error'
      ? t('copyButtonStateError')
      : t('copyButtonStateIdle');
}

/** Produces a concise summary of what changed between two snapshots. */
export function computeChangeSummary(
  before: WarCopyA11ySnapshot,
  now: WarCopyA11ySnapshot,
  sensitive: boolean,
  t: CopyTranslateFn,
): string {
  const changes: string[] = [];
  if (before.name !== now.name) {
    changes.push(t('copyButtonChangeName', { name: now.name }));
  }
  if (before.state !== now.state) {
    changes.push(
      t('copyButtonChangeState', {
        from: stateLabel(before.state, t),
        to: stateLabel(now.state, t),
      }),
    );
  }
  if (before.valueText !== now.valueText) {
    const delta = now.valueLength - before.valueLength;
    if (sensitive || delta === 0) {
      changes.push(t('copyButtonChangeContent'));
    } else if (delta > 0) {
      changes.push(t('copyButtonChangeContentMore', { n: delta }));
    } else {
      changes.push(t('copyButtonChangeContentFewer', { n: Math.abs(delta) }));
    }
  }
  if (now.count > before.count) {
    changes.push(
      t('copyButtonChangeCount', {
        delta: now.count - before.count,
        from: before.count,
        to: now.count,
      }),
    );
  }
  if (before.disabled !== now.disabled) {
    changes.push(
      t(now.disabled ? 'copyButtonChangeDisabled' : 'copyButtonChangeEnabled'),
    );
  }
  if (before.loading !== now.loading) {
    changes.push(
      t(now.loading ? 'copyButtonChangeLoading' : 'copyButtonChangeLoaded'),
    );
  }
  if (!changes.length) return t('copyButtonNoChanges');
  const listed = changes.slice(0, MAX_LISTED_CHANGES);
  if (changes.length > listed.length) {
    listed.push(t('copyButtonChangeMore', { n: changes.length - listed.length }));
  }
  return t('copyButtonChanged', { changes: listed.join('; ') });
}
