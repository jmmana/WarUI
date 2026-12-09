export interface GridErrorOptions {
  /** Longest displayed message in characters. Default 200. */
  readonly maxMessageLength?: number;
  /** Adds the error name, the full length and a stack to `detail`. Default false. */
  readonly debugMode?: boolean;
}

export interface GridSafeError {
  /** Plain text, control characters removed, truncated with an ellipsis. Render with textContent only. */
  readonly message: string;
  readonly truncated: boolean;
  /** Length of the message before truncation. */
  readonly fullLength: number;
  /** Present only in debugMode. Still plain text; never render it as HTML. */
  readonly detail?: string;
}

const control = /[\u0000-\u0008\u000b-\u001f\u007f-\u009f​-‏‪-‮⁦-⁩﻿]/gu;

function rawMessage(error: unknown, seen: Set<unknown>, depth = 0): string {
  if (typeof error === 'string') return error;
  if (error === null || error === undefined) return '';
  if (
    typeof error === 'number' ||
    typeof error === 'boolean' ||
    typeof error === 'bigint'
  )
    return String(error);
  if (typeof error === 'object') {
    if (seen.has(error) || depth > 4) return '';
    seen.add(error);
    try {
      const message = (error as { message?: unknown }).message;
      if (typeof message === 'string') return message;
      if (message !== undefined) return rawMessage(message, seen, depth + 1);
      const cause = (error as { cause?: unknown }).cause;
      if (cause !== undefined) return rawMessage(cause, seen, depth + 1);
    } catch {
      return '';
    }
  }
  return '';
}

/** Normalizes any text for display: strips control and bidi characters, collapses whitespace, caps the length. */
export function capGridErrorText(
  text: string,
  maxLength = 200,
): {
  readonly text: string;
  readonly truncated: boolean;
  readonly fullLength: number;
} {
  const clean = text.replace(control, ' ').replace(/\s+/gu, ' ').trim();
  const limit = Math.max(1, Math.floor(maxLength));
  const characters = Array.from(clean);
  if (characters.length <= limit)
    return { text: clean, truncated: false, fullLength: characters.length };
  return {
    text: `${characters.slice(0, Math.max(0, limit - 1)).join('')}…`,
    truncated: true,
    fullLength: characters.length,
  };
}

function stackOf(error: unknown): string | undefined {
  try {
    const stack = (error as { stack?: unknown } | null)?.stack;
    return typeof stack === 'string' ? stack : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Turns any thrown value into safe text. Production mode (the default) never includes stacks.
 * Circular causes, throwing getters and non-error values are handled.
 */
export function formatGridError(
  error: unknown,
  fallback: string,
  options: GridErrorOptions = {},
): GridSafeError {
  const capped = capGridErrorText(
    rawMessage(error, new Set()),
    options.maxMessageLength,
  );
  const message = capped.text || fallback;
  if (!options.debugMode)
    return {
      message,
      truncated: capped.truncated,
      fullLength: capped.fullLength,
    };
  const name = (() => {
    try {
      return typeof (error as { name?: unknown } | null)?.name === 'string'
        ? String((error as { name: string }).name)
        : typeof error;
    } catch {
      return typeof error;
    }
  })();
  const lines = [`${name}, message length ${capped.fullLength}`];
  const stack = stackOf(error);
  if (stack)
    lines.push(
      ...stack
        .split('\n')
        .slice(0, 20)
        .map((l) => capGridErrorText(l, 300).text),
    );
  return {
    message,
    truncated: capped.truncated,
    fullLength: capped.fullLength,
    detail: lines.join('\n'),
  };
}

/** Validator and editor messages: same cleaning as errors, always a string. */
export function formatValidatorMessage(
  message: unknown,
  maxLength = 300,
): string {
  return capGridErrorText(typeof message === 'string' ? message : '', maxLength)
    .text;
}
