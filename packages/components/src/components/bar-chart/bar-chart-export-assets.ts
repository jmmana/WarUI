// Fonts and images inlined into an exported SVG; loaded on the first export.
import type { WarBarChartExport } from './bar-chart-types.js';

const NS = 'http://www.w3.org/2000/svg';

const formatBase64 = (bytes: Uint8Array): string => {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000)
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
};

const isSameOrigin = (url: string): boolean =>
  new URL(url, document.baseURI).origin === location.origin;

async function loadData(
  url: string,
  options: WarBarChartExport,
  what: string,
): Promise<{ bytes: Uint8Array; type: string }> {
  const crossed = !isSameOrigin(url);
  try {
    const response = await fetch(url, {
      mode: 'cors',
      credentials:
        options.crossOrigin === 'use-credentials' ? 'include' : 'same-origin',
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return {
      bytes: new Uint8Array(await response.arrayBuffer()),
      type: response.headers.get('content-type') ?? 'application/octet-stream',
    };
  } catch (error) {
    throw new Error(
      crossed
        ? `Cannot embed ${what} ${url}: the server must allow CORS (${String(error)}).`
        : `Cannot embed ${what} ${url} (${String(error)}).`,
    );
  }
}

/** Families named by `font-family` declarations of the SVG text. */
export function getFamilies(svgText: string): string[] {
  const found = new Set<string>();
  for (const [, list] of svgText.matchAll(
    /font-family:([^;"]+(?:&quot;[^;]*&quot;)?[^;"]*)/g,
  ))
    for (const name of list!.replaceAll('&quot;', '').split(','))
      found.add(name.trim().replace(/^['"]|['"]$/g, ''));
  return [...found].filter(Boolean);
}

/** Creates the font-face rules of the fonts given as bytes. */
function createGivenFontRules(
  used: string[],
  options: WarBarChartExport,
): string[] {
  const rules: string[] = [];
  for (const [family, data] of Object.entries(options.fonts ?? {})) {
    if (!used.includes(family)) continue;
    const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
    rules.push(
      `@font-face{font-family:"${family}";src:url(data:font/ttf;base64,${formatBase64(bytes)}) format("truetype")}`,
    );
  }
  return rules;
}

/** Creates the font-face rules of the page fonts, with their files inlined. */
async function createPageFontRules(
  used: string[],
  options: WarBarChartExport,
): Promise<string[]> {
  const rules: string[] = [];
  const given = new Set(Object.keys(options.fonts ?? {}));
  for (const sheet of [...document.styleSheets]) {
    let list: CSSRuleList;
    try {
      list = sheet.cssRules;
    } catch {
      continue;
    }
    for (const rule of [...list]) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      const family = rule.style
        .getPropertyValue('font-family')
        .replace(/^['"]|['"]$/g, '');
      if (!used.includes(family) || given.has(family)) continue;
      const source = /url\((['"]?)(.*?)\1\)/.exec(
        rule.style.getPropertyValue('src'),
      );
      if (!source) continue;
      const url = new URL(source[2]!, sheet.href ?? document.baseURI).href;
      const { bytes, type } = await loadData(url, options, 'font');
      rules.push(
        rule.cssText.replace(
          /src:[^;]*;/,
          `src:url(data:${type};base64,${formatBase64(bytes)});`,
        ),
      );
    }
  }
  return rules;
}

/** Inlines the used fonts as a style element. */
async function applyFonts(
  root: Element,
  svgText: string,
  options: WarBarChartExport,
): Promise<void> {
  const used = getFamilies(svgText);
  const rules = [
    ...createGivenFontRules(used, options),
    ...(await createPageFontRules(used, options)),
  ];
  if (!rules.length) return;
  const style = root.ownerDocument.createElementNS(NS, 'style');
  if (options.nonce) style.setAttribute('nonce', options.nonce);
  style.textContent = rules.join('\n');
  root.prepend(style);
}

/** Inlines the linked images as data URLs. */
async function applyImages(
  root: Element,
  options: WarBarChartExport,
): Promise<void> {
  for (const image of root.querySelectorAll('image')) {
    const url =
      image.getAttribute('href') ??
      image.getAttributeNS('http://www.w3.org/1999/xlink', 'href');
    if (!url || url.startsWith('data:')) continue;
    const { bytes, type } = await loadData(
      new URL(url, document.baseURI).href,
      options,
      'image',
    );
    image.setAttribute('href', `data:${type};base64,${formatBase64(bytes)}`);
  }
}

/** Inlines used fonts as @font-face data URLs and images as data URLs. */
export async function applyAssets(
  svgText: string,
  options: WarBarChartExport,
): Promise<string> {
  await document.fonts?.ready;
  const root = new DOMParser().parseFromString(
    svgText,
    'image/svg+xml',
  ).documentElement;
  if (options.embedFonts) await applyFonts(root, svgText, options);
  if (options.embedImages) await applyImages(root, options);
  return new XMLSerializer().serializeToString(root);
}
