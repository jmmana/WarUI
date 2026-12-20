let nextId = 0;

/** Returns the next serial number used to build the ids of one element. */
export function getNextAutocompleteSerial(): number {
  return ++nextId;
}

/** Restarts the serial counter (tests and server rendering). */
export function applyResetAutocompleteSerial(): void {
  nextId = 0;
}
