/** A backdrop that can join the per-document stack of visible backdrops. */
export interface StackMember {
  readonly ownerDocument: Document;
  requestUpdate(): void;
}

const stacks = new WeakMap<Document, StackMember[]>();

function list(doc: Document): StackMember[] {
  let members = stacks.get(doc);
  if (!members) stacks.set(doc, (members = []));
  return members;
}

function notify(doc: Document): void {
  for (const member of list(doc)) member.requestUpdate();
}

/** Adds the member on top of the stack (no-op when already present). */
export function joinStack(member: StackMember): void {
  const members = list(member.ownerDocument);
  if (members.includes(member)) return;
  members.push(member);
  notify(member.ownerDocument);
}

/** Removes the member wherever it is in the stack (closing out of order is fine). */
export function leaveStack(member: StackMember): void {
  const members = list(member.ownerDocument);
  const index = members.indexOf(member);
  if (index < 0) return;
  members.splice(index, 1);
  notify(member.ownerDocument);
  member.requestUpdate();
}

/** Zero-based position from the bottom, or -1 when the member is not on the stack. */
export function stackPosition(member: StackMember): number {
  return list(member.ownerDocument).indexOf(member);
}

/** Number of backdrops currently on the stack of the member's document. */
export function stackSize(doc: Document): number {
  return list(doc).length;
}
