import { ref } from 'lit/directives/ref.js';

/** Returns the value when it is a finite number, else the fallback. @exception default-path */
export const finite = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;
/** Returns the value as an array without null or undefined entries. @exception default-path */
export const list = <T>(value: unknown): T[] =>
  Array.isArray(value)
    ? (value as T[]).filter((item) => item !== null && item !== undefined)
    : [];

// Writes through the CSSOM so a strict style policy never blocks the layout.
/** Returns a ref directive that applies inline styles to its element. @exception default-path */
export const paint = (styles: Record<string, string>) =>
  ref((node) => {
    const style = (node as HTMLElement | undefined)?.style;
    if (!style) return;
    node?.removeAttribute('style');
    for (const [name, value] of Object.entries(styles))
      style.setProperty(name, value);
  });
