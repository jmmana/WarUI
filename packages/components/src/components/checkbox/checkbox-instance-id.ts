let instanceCount = 0;

/** Returns the next unique instance number of a checkbox. @exception default-path */
export function nextCheckboxInstanceId(): number {
  return ++instanceCount;
}
