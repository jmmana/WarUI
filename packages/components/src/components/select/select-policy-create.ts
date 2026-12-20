export interface SelectCreateOutcome {
  status: 'created' | 'failed';
  pending: string[];
  selected: string[];
  error?: string;
  retry: () => Promise<SelectCreateOutcome>;
}


/** Runs an async creation; a failure removes the pending token and offers a retry. */
export async function selectCreateWithRollback(
  text: string,
  create: (text: string) => Promise<string>,
  mode: 'optimistic' | 'pessimistic',
  onChange: (state: { pending: string[]; selected: string[] }) => void = () =>
    undefined,
): Promise<SelectCreateOutcome> {
  const state = {
    pending: [text],
    selected: mode === 'optimistic' ? [text] : ([] as string[]),
  };
  onChange({ pending: [...state.pending], selected: [...state.selected] });
  const retry = () => selectCreateWithRollback(text, create, mode, onChange);
  try {
    const value = await create(text);
    const done = { pending: [], selected: [value] };
    onChange(done);
    return { status: 'created', ...done, retry };
  } catch (error) {
    const failed = { pending: [], selected: [] };
    onChange(failed);
    return {
      status: 'failed',
      ...failed,
      error: (error as Error).message,
      retry,
    };
  }
}


export type SelectCommitOn = 'enter' | 'blur' | 'keystroke';


export const selectShouldCommit = (
  policy: SelectCommitOn,
  event: 'enter' | 'blur' | 'keystroke',
): boolean => policy === event || (event === 'enter' && policy === 'keystroke');


/** Returns the typed text plus the selected completion tail. */
export function selectInlineCompletion(
  query: string,
  labels: readonly string[],
): { text: string; selectionStart: number; selectionEnd: number } | undefined {
  if (!query) return undefined;
  const hit = labels.find((label) =>
    label.toLowerCase().startsWith(query.toLowerCase()),
  );
  if (!hit || hit.length === query.length) return undefined;
  return {
    text: query + hit.slice(query.length),
    selectionStart: query.length,
    selectionEnd: hit.length,
  };
}


export type SelectCreationEvent =
  'created' | 'duplicate' | 'invalid' | 'pending' | 'failed';


const defaultAnnouncements: Record<SelectCreationEvent, string> = {
  created: '{value} added',
  duplicate: '{value} is already selected',
  invalid: '{value} is not allowed',
  pending: 'Adding {value}',
  failed: 'Could not add {value}',
};


export function selectCreationAnnouncement(
  event: SelectCreationEvent,
  value: string,
  messages: Partial<Record<SelectCreationEvent, string>> = {},
): string {
  return (messages[event] ?? defaultAnnouncements[event]).replace(
    '{value}',
    value,
  );
}


/** True when a key press may commit a token; IME composition never does. */
export const selectCanCommitToken = (event: {
  key: string;
  isComposing?: boolean;
  keyCode?: number;
}): boolean =>
  !event.isComposing && event.keyCode !== 229 && event.key === 'Enter';


/** Splits typed text on separators without cutting an IME composition. */
export function selectSplitTokens(
  text: string,
  separators: readonly string[],
  composing = false,
) {
  if (composing) return { tokens: [], rest: text };
  const pattern = new RegExp(
    `[${separators.map((s) => s.replace(/[\\\]^-]/g, '\\$&')).join('')}]`,
    'u',
  );
  const parts = text.split(pattern);
  return {
    tokens: parts.slice(0, -1).filter(Boolean),
    rest: parts.at(-1) ?? '',
  };
}


export const escapes: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};
