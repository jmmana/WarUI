import type { ChildPart } from 'lit';
import { directive, Directive, type PartInfo } from 'lit/directive.js';
import { getDirectiveClass } from 'lit/directive-helpers.js';
import { repeat } from 'lit/directives/repeat.js';

type KeyOf = (item: never, index: number) => unknown;
type Draw = (item: never, index: number) => unknown;

/*
 * The first render draws its lists with a plain array. `repeat` would replace
 * those nodes, having no keys for them, so it is first given the ids they show.
 */
interface RepeatInstance extends Directive {
  render(...args: unknown[]): unknown;
  update(part: ChildPart, args: unknown[]): unknown;
}

type RepeatClass = new (info: PartInfo) => RepeatInstance;

const Repeat = getDirectiveClass(repeat([], String)) as unknown as RepeatClass;

class KeepRepeat extends Repeat {
  private isPrimed = false;

  override update(part: ChildPart, args: unknown[]): unknown {
    const [items, keyOf, draw, attribute] = args as [
      unknown[],
      KeyOf,
      Draw,
      string,
    ];
    if (!this.isPrimed) {
      this.isPrimed = true;
      const drawn = Array.from((part.parentNode as Element).children, (node) =>
        node.getAttribute(attribute),
      ).filter((id) => id !== null);
      // A part without a value makes `repeat` only remember the keys.
      if (drawn.length) super.update({} as ChildPart, [drawn, String, String]);
    }
    return super.update(part, [items, keyOf, draw]);
  }
}

const keep = directive(KeepRepeat) as unknown as (
  items: readonly unknown[],
  keyOf: unknown,
  draw: unknown,
  attribute: string,
) => unknown;

/** `repeat` that keeps the nodes of the first render, found by `attribute`. */
export function renderKeptList<T>(
  items: readonly T[],
  keyOf: (item: T, index: number) => unknown,
  draw: (item: T, index: number) => unknown,
  attribute: string,
): unknown {
  return keep(items, keyOf, draw, attribute);
}
