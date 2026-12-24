import { createControlledAnswer } from '@warlockcode/warui/components/text-area/controlled-answer';

/**
 * A `v-model` app may answer after the next keystroke. Writing that older answer
 * to the element would take characters away, so it is left out; any value the
 * field did not report (a reset, a formatted text) is written as before.
 */
export interface TypedEchoes {
  /** Call before reporting what the user typed. */
  send(value: string): void;
  /** Whether the app's `value` is to be written; false for an older answer. */
  accept(value: string | undefined): boolean;
}

/** Creates the record of one wrapper instance. */
export function createTypedEchoes(): TypedEchoes {
  // `listen` is never called: these wrappers keep a refused text, so silence puts
  // nothing back, and an answer is known as old however long it takes.
  const answer = createControlledAnswer<string>({ wait: () => 1, revert: () => undefined });
  return {
    send: (value) => answer.send(value),
    accept: (value) => value === undefined || answer.receive(value),
  };
}
