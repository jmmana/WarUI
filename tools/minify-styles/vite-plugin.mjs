// The same minification for tools that bundle the component sources.
import { minifySourceStyles } from './minify-source.mjs';

/** Minifies css`` literals of the component sources while Vite builds them. */
export function createMinifyStylesPlugin() {
  return {
    name: 'warui-minify-styles',
    enforce: 'pre',
    transform(code, id) {
      if (!/packages\/components\/src\/.*\.ts$/.test(id)) return null;
      const out = minifySourceStyles(code, id);
      return out === code ? null : { code: out, map: null };
    },
  };
}
