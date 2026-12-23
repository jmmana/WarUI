// @vitest-environment node

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { expect, test } from 'vitest';

const namedColors = new Set(
  `
aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet
brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan
darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen
darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey
darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite
forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew
hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue
lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon
lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen
linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen
mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream
mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod
palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple
rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna
silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato
turquoise violet wheat white whitesmoke yellow yellowgreen
`
    .trim()
    .split(/\s+/),
);

function isColorLiteral(value: string): boolean {
  if (
    /#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})(?![\w-])|\b(?:rgba?|hsla?)\s*\(/i.test(
      value,
    )
  ) {
    return true;
  }
  const text = value.trim().toLowerCase();
  if (namedColors.has(text)) return true;

  // Match CSS declaration values without treating identifiers in token names as colors.
  for (const match of text.matchAll(
    /(?:^|[;{\n])\s*[-\w]+\s*:\s*([^;}\n]+)/g,
  )) {
    const words = match[1]?.match(/[a-z][\w-]*/g) ?? [];
    if (words.some((word) => namedColors.has(word))) return true;
  }
  return false;
}

/**
 * Colour-picker files whose subject matter is colour itself: the CSS named-colour
 * table, colour parsing and formatting, contrast and theme tables, and the test
 * fixtures that feed them. Their literals are data, not styling. Every other
 * component stays fully guarded; do not add paths here for styling.
 */
const colorDataFiles = new Set([
  'components/color-picker/devx-data.ts',
  'components/color-picker/fields-parse.ts',
  'components/color-picker/integration.ts',
  'components/color-picker/named-colors.ts',
  'components/color-picker/static-preview.ts',
  'components/color-picker/war-color-picker-a11y.ts',
  'components/color-picker/war-color-picker-a11y-naming.ts',
  'components/color-picker/war-color-picker-batch11.test.ts',
  'components/color-picker/war-color-picker-batch12.test.ts',
  'components/color-picker/war-color-picker-batch13.test.ts',
  'components/color-picker/war-color-picker-batch14.test.ts',
  'components/color-picker/war-color-picker-batch16.test.ts',
  'components/color-picker/war-color-picker-batch17.test.ts',
  'components/color-picker/war-color-picker-batch18.test.ts',
  'components/color-picker/war-color-picker-batch19.test.ts',
  'components/color-picker/war-color-picker-batch20.test.ts',
  'components/color-picker/war-color-picker-batch3.test.ts',
  'components/color-picker/war-color-picker-batch4.test.ts',
  'components/color-picker/war-color-picker-fields.ts',
  'components/color-picker/war-color-picker-fields-models.ts',
  'components/color-picker/war-color-picker-i18n.ts',
  'components/color-picker/war-color-picker-i18n-catalogs.ts',
  'components/color-picker/war-color-picker-render.ts',
  'components/color-picker/war-color-picker-render-strategy.ts',
  'components/color-picker/war-color-picker-theme.ts',
  'components/color-picker/war-color-picker-theme-scheme.ts',
  'components/color-picker/war-color-picker-theme-structure.ts',
  'components/color-picker/war-color-picker-theme-tokens.ts',
]);

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory()
      ? sourceFiles(path)
      : path.endsWith('.ts')
        ? [path]
        : [];
  });
}

test('component sources use theme tokens instead of color literals', () => {
  const root = fileURLToPath(
    new URL('../../../components/src/', import.meta.url),
  );
  const violations: string[] = [];
  for (const path of sourceFiles(root)) {
    if (colorDataFiles.has(path.slice(root.length))) continue;
    const source = ts.createSourceFile(
      path,
      readFileSync(path, 'utf8'),
      ts.ScriptTarget.Latest,
      true,
    );
    function visit(node: ts.Node): void {
      if (
        (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node)) &&
        isColorLiteral(node.text)
      ) {
        const { line } = source.getLineAndCharacterOfPosition(
          node.getStart(source),
        );
        violations.push(`${path}:${line + 1}`);
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
  expect(violations).toEqual([]);
}, 120_000); // scans every component source; slow on a busy CI runner

test('color scanner rejects hex, functional and named colors', () => {
  for (const sample of [
    '#fff',
    '#11223344',
    'rgb(1 2 3)',
    'hsl(0 0% 0%)',
    'Rebeccapurple',
    'a { border: 1px solid red; }',
  ]) {
    expect(isColorLiteral(sample)).toBe(true);
  }
  expect(isColorLiteral('color: var(--war-color-primary);')).toBe(false);
});
