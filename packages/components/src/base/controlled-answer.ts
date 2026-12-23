/**
 * Controlled fields: `value` belongs to the app. What the user typed stays on
 * screen while the app answers, an echo of a value already sent (late or one step
 * behind) changes nothing, any other value wins at once, and after a silence the
 * app's value comes back.
 */

/** Sent values remembered while the app has not answered. */
const SENT_LIMIT = 100;

export interface ControlledAnswerOptions<T> {
  /**
   * Milliseconds to wait for the answer. 0: the app answers while its listener
   * runs, or in a microtask queued there; every `value` it sets counts.
   */
  wait: () => number;
  /** Puts the app's current value back on screen. */
  revert: () => void;
  /** While true (an input method is composing) nothing is put back. */
  isComposing?: () => boolean;
  /** Compares two values; `Object.is` when left out. */
  isSame?: (first: T, second: T) => boolean;
}

export interface ControlledAnswer<T> {
  /** Call before telling the app about a new value. */
  send(value: T): void;
  /** Call after the app was told: starts waiting if it has not answered yet. */
  listen(): void;
  /** Call when the app sets `value`; false means it is an echo to leave alone. */
  receive(value: T): boolean;
  /**
   * Stops waiting, when the field leaves the page: a value the app has not
   * answered is given up and the app's own is put back.
   */
  clear(): void;
}

/** Creates the timer of one field: `onSilence` runs after the wait, in a microtask when it is 0. */
function createSilenceWatch(wait: () => number, onSilence: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stop = (): void => clearTimeout(timer);
  return {
    stop,
    start(): void {
      stop();
      if (wait()) timer = setTimeout(onSilence, wait());
      else queueMicrotask(onSilence);
    },
  };
}

/** Creates the bookkeeping of one controlled field. */
export function createControlledAnswer<T>(options: ControlledAnswerOptions<T>): ControlledAnswer<T> {
  const isSame = options.isSame ?? ((first: T, second: T) => Object.is(first, second));
  let sent: T[] = [];
  let isAnswered = true;
  let held: { value: T } | undefined;
  const watch = createSilenceWatch(options.wait, () => handleSilence());

  const reset = (): void => {
    watch.stop();
    sent = [];
    isAnswered = true;
  };
  const handleSilence = (): void => {
    if (isAnswered) return;
    if (!options.isComposing?.()) {
      reset();
      options.revert();
    } else if (options.wait()) watch.start();
  };

  return {
    clear() {
      const isPending = !isAnswered;
      reset();
      if (isPending) options.revert();
    },
    send(value) {
      watch.stop();
      sent = options.wait() ? [...sent, value].slice(-SENT_LIMIT) : [];
      isAnswered = false;
    },
    listen() {
      if (!isAnswered) watch.start();
    },
    receive(value) {
      const index = options.wait() ? sent.findIndex((entry) => isSame(entry, value)) : -1;
      // A render that repeats what the app already held is not an answer.
      const isRepeat = options.wait() > 0 && !isAnswered && held !== undefined && isSame(held.value, value);
      held = { value };
      if (index < 0) {
        if (!isRepeat) reset();
        return !isRepeat;
      }
      // The wait goes on until the newest value is answered.
      sent = sent.slice(index + 1);
      isAnswered = !sent.length;
      return false;
    },
  };
}
