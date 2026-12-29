/** Lets long searches give the page its turn back (CALE-A15-F19, F20). */

/** Milliseconds of work between two turns. */
const BUDGET = 10;

/** Returns a check: `null` while there is time, else a promise that resolves in a later task. */
export function createTurns(): () => Promise<void> | null {
  let began = performance.now();
  return () => {
    if (performance.now() - began < BUDGET) return null;
    return new Promise((done) => {
      setTimeout(() => {
        began = performance.now();
        done();
      }, 0);
    });
  };
}
