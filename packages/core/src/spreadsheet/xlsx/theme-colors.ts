/** Colours of a workbook: direct, from the theme with a tint, or from the palette. */
import { getChild, parseXmlTree, type XmlNode } from '../../ooxml/xml-tree.js';

/** The Office theme, used when a file brings none. */
const OFFICE = [
  'ffffff',
  '000000',
  'e7e6e6',
  '44546a',
  '4472c4',
  'ed7d31',
  'a5a5a5',
  'ffc000',
  '5b9bd5',
  '70ad47',
  '0563c1',
  '954f72',
];

/** The legacy indexed palette: 64 colours, the first eight given twice. */
const BASIC = '000000 ffffff ff0000 00ff00 0000ff ffff00 ff00ff 00ffff';
const PALETTE = (
  `${BASIC} ${BASIC} ` +
  '800000 008000 000080 808000 800080 008080 c0c0c0 808080 9999ff 993366 ffffcc ccffff 660066 ff8080 0066cc ccccff 000080 ff00ff ffff00 00ffff 800080 800000 008080 0000ff ' +
  '00ccff ccffff ccffcc ffff99 99ccff ff99cc cc99ff ffcc99 3366ff 33cccc 99cc00 ffcc00 ff9900 ff6600 666699 969696 003366 339966 003300 333300 993300 993366 333399 333333'
).split(' ');

/** Theme colours in the order styles refer to them: light 1 before dark 1. */
export function readThemeColors(
  xml: string | undefined,
  createError: (message: string) => Error,
): readonly string[] {
  if (!xml) return OFFICE;
  const scheme = getChild(
    getChild(parseXmlTree(xml, createError), 'themeElements'),
    'clrScheme',
  );
  if (!scheme) return OFFICE;
  const colors = scheme.children.map((entry, i) => {
    const color = entry.children[0]?.attributes;
    return (color?.['lastClr'] ?? color?.['val'] ?? OFFICE[i]!).toLowerCase();
  });
  const [dark1, light1, dark2, light2, ...rest] = colors;
  return [light1!, dark1!, light2!, dark2!, ...rest];
}

/** Lightens (tint above zero) or darkens a colour through its luminance. */
function applyTint(hex: string, tint: number): string {
  if (!tint) return hex;
  const rgb = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(...rgb);
  const min = Math.min(...rgb);
  const light = (max + min) / 2;
  const next = tint < 0 ? light * (1 + tint) : light * (1 - tint) + tint;
  const spread = 1 - Math.abs(2 * light - 1);
  const scale = spread ? (1 - Math.abs(2 * next - 1)) / spread : 0;
  return rgb
    .map((v) => Math.round((next + (v - light) * scale) * 255))
    .map((v) => Math.min(Math.max(v, 0), 255).toString(16).padStart(2, '0'))
    .join('');
}

/** `#rrggbb` of a colour element; undefined for automatic colours. */
export function readColor(
  node: XmlNode | undefined,
  theme: readonly string[],
): string | undefined {
  if (!node) return undefined;
  const { rgb, theme: slot, indexed, tint } = node.attributes;
  let hex: string | undefined;
  if (rgb) hex = rgb.slice(-6).toLowerCase();
  else if (slot !== undefined) hex = theme[Number(slot)];
  else if (indexed !== undefined) {
    hex = PALETTE[Number(indexed)];
  }
  return hex ? `#${applyTint(hex, Number(tint ?? 0))}` : undefined;
}
