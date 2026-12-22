/** Counter behind the unique ids of every text area instance. */
let lastInstanceId = 0;

/** Returns the next unique instance number, shared by all text areas. @exception default-path */
export function getNextInstanceId(): number {
  return ++lastInstanceId;
}
