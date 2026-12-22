let nextBackToTopId = 0;

/** Returns the next unique number used to build the tooltip id of a button. */
export function createBackToTopId(): number {
  nextBackToTopId += 1;
  return nextBackToTopId;
}
