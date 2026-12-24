/** JSON text of row values that may hold what `JSON.stringify` refuses. */

export interface WarDataViewJsonText {
  content: string;
  /** A reference back to an object that holds it was written as "[Circular]". */
  isCircular: boolean;
}

/**
 * `JSON.stringify` that writes a circular reference as "[Circular]" and a BigInt
 * as text, and a date at any depth as ISO text, or as milliseconds with `epoch`.
 */
export function formatJsonText(value: unknown, space?: number, dateFormat?: 'iso' | 'epoch'): WarDataViewJsonText {
  const holders: unknown[] = [];
  let isCircular = false;
  const content = JSON.stringify(
    value,
    function (this: Record<string, unknown>, key: string, child: unknown): unknown {
      const raw = this[key];
      if (raw instanceof Date && dateFormat === 'epoch') return raw.getTime();
      if (typeof child === 'bigint') return child.toString();
      if (!child || typeof child !== 'object') return child;
      while (holders.length && holders[holders.length - 1] !== this) holders.pop();
      if (holders.includes(child)) {
        isCircular = true;
        return '[Circular]';
      }
      holders.push(child);
      return child;
    },
    space,
  );
  return { content, isCircular };
}
