/** The marks of dirty rows, and the conflicts with the source they carry. */

/** A property edited here and changed in the source too. */
export interface Clash {
  readonly keys: readonly string[];
  /** What the source holds; `removed` when it has no such key. */
  readonly value: unknown;
  readonly removed: boolean;
  readonly original: unknown;
  /** A reset chose the value: it stands although it equals the original. */
  isHeld?: boolean;
}

/** True when one row is the other, or inside it. */
const isRelated = (a: string, b: string): boolean =>
  a === b ||
  a.startsWith(`${b.slice(0, -1)},`) ||
  b.startsWith(`${a.slice(0, -1)},`);

/** Row ids marked dirty; clearing them ends the open conflicts too. */
export class MarkSet extends Set<string> {
  /** The open conflicts by row id. */
  readonly clashes = new Map<string, Clash>();

  override clear(): void {
    super.clear();
    this.clashes.clear();
  }

  /** Ends the conflicts of a row that was taken as saved. */
  removeClashes(id: string): void {
    for (const name of this.clashes.keys())
      if (isRelated(name, id)) this.clashes.delete(name);
  }

  /** Says whether the value of a row was chosen by a reset. */
  setHeld(id: string, isHeld: boolean): void {
    for (const [name, clash] of this.clashes)
      if (isRelated(name, id)) clash.isHeld = isHeld;
  }
}
