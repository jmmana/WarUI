import { createControlledAnswer } from '@warlockcode/warui/components/text-area/controlled-answer';

/**
 * The value of a field that reports a change on every keystroke. React answers
 * after the event, so putting the old value back at once would take characters
 * away: the field keeps the typed text while the app answers, and goes back only
 * when the app stays silent.
 */
export interface TypedWrites {
  /** Call when the field reports `value`, before telling the app. */
  send(value: string): void;
  /** Call after the app has been told. */
  listen(): void;
  /** Whether a new render's `value` is to be written; false for a late echo. */
  accept(value: string | undefined): boolean;
}

/** The same wait the wrappers give the elements that hold a controlled value. */
const ANSWER_WAIT_MS = 100;

/** Creates the record of one wrapper instance; `revert` writes the app's value. */
export function createTypedWrites(revert: (value: string) => void): TypedWrites {
  let held: string | undefined;
  const answer = createControlledAnswer<string>({
    wait: () => ANSWER_WAIT_MS,
    revert: () => {
      if (held !== undefined) revert(held);
    },
  });
  return {
    send: (value) => {
      if (held !== undefined) answer.send(value);
    },
    listen: () => {
      if (held !== undefined) answer.listen();
    },
    accept: (value) => {
      held = value;
      return value === undefined || answer.receive(value);
    },
  };
}
