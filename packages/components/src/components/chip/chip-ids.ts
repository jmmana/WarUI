let chipId = 0;

/** Creates the next unique chip id, used to link ids inside one chip. */
export function createChipId(): number {
  return ++chipId;
}
