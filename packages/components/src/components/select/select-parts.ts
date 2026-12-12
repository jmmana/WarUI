/** Class names for a part: static text or a function of the part element. */
export type WarSelectPartClass = string | ((part: HTMLElement) => string);
/** Style declarations for a part, custom properties included. */
export type WarSelectPartStyle =
  | Readonly<Record<string, string>>
  | ((part: HTMLElement) => Readonly<Record<string, string>>);

export type WarSelectClassNames = Readonly<
  Record<string, WarSelectPartClass | undefined>
>;
export type WarSelectPartStyles = Readonly<
  Record<string, WarSelectPartStyle | undefined>
>;

const applied = new WeakMap<HTMLElement, string[]>();
const appliedStyle = new WeakMap<HTMLElement, string[]>();

/** Splits a class string into tokens. */
export const tokens = (text: string): string[] =>
  text.split(/\s+/).filter(Boolean);

/**
 * Applies caller classes and styles to the shadow parts. Styles are set
 * through the CSSOM, so they work under a strict CSP. Earlier values the
 * caller no longer supplies are removed again.
 */
export function applyParts(
  root: ParentNode,
  classNames: WarSelectClassNames | undefined,
  styles: WarSelectPartStyles | undefined,
): void {
  for (const part of root.querySelectorAll<HTMLElement>('[part]')) {
    const names = part.getAttribute('part')?.split(' ') ?? [];
    const wanted: string[] = [];
    const declared: Record<string, string> = {};
    for (const name of names) {
      const cls = classNames?.[name];
      if (cls)
        wanted.push(...tokens(typeof cls === 'function' ? cls(part) : cls));
      const style = styles?.[name];
      if (style)
        Object.assign(
          declared,
          typeof style === 'function' ? style(part) : style,
        );
    }
    const before = applied.get(part) ?? [];
    for (const old of before)
      if (!wanted.includes(old)) part.classList.remove(old);
    for (const cls of wanted) part.classList.add(cls);
    if (wanted.length || before.length) applied.set(part, wanted);
    const oldStyle = appliedStyle.get(part) ?? [];
    for (const key of oldStyle)
      if (!(key in declared)) part.style.removeProperty(key);
    for (const [key, value] of Object.entries(declared))
      part.style.setProperty(key, value);
    if (oldStyle.length || Object.keys(declared).length)
      appliedStyle.set(part, Object.keys(declared));
  }
}
