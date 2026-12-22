/**
 * Where imported glyphs are kept, by name. No Lit and no DOM, so server code
 * and plain React can use the glyph modules on their own.
 */

/** One glyph on the 24 px grid: a single stroked path. */
export interface WarIconGlyph {
  readonly name: string;
  /** The `d` attribute of the path. */
  readonly path: string;
  /** Whether it points somewhere and mirrors in right-to-left text. */
  readonly directional: boolean;
}

const glyphs = new Map<string, WarIconGlyph>();

/** Creates a glyph and registers it so that `<war-icon name>` finds it. */
export function createIcon(
  name: string,
  path: string,
  directional = false,
): WarIconGlyph {
  const glyph = Object.freeze({ name, path, directional });
  glyphs.set(name, glyph);
  return glyph;
}

/** Gets the registered glyph of a name, if its module has been imported. */
export function getIcon(name: string): WarIconGlyph | undefined {
  return glyphs.get(name);
}
