/**
 * Optional image export (CODEV-A15-F12), loaded with `import()` the first time it is needed. It draws the
 * visible code to a canvas with the colours the viewer shows right now and makes no network request.
 */
import type * as codeView from '@warlockcode/warui-core/code-view';

type Token = codeView.CodeToken;

export interface Ctx2D {
  fillStyle: string;
  font: string;
  textBaseline: string;
  fillRect(x: number, y: number, w: number, h: number): void;
  fillText(text: string, x: number, y: number): void;
  measureText(text: string): { width: number };
  scale(x: number, y: number): void;
}

export interface ImageTheme {
  background: string;
  text: string;
  lineNumber: string;
  categories: Readonly<Record<string, string>>;
}

export interface ImageOptions {
  padding?: number;
  scale?: number;
  fontSize?: number;
  lineHeight?: number;
  lineNumbers?: boolean;
  startLine?: number;
  maxLines?: number;
  fontFamily?: string;
}

export interface ImageLine {
  text: string;
  tokens: readonly Token[];
}

/** Draws one code line (optional number plus coloured token runs) at the given y. */
function renderImageLine(
  ctx: Ctx2D,
  line: ImageLine,
  theme: ImageTheme,
  y: number,
  startX: number,
  cw: number,
  number: string,
  pad: number,
): void {
  if (number) {
    ctx.fillStyle = theme.lineNumber;
    ctx.fillText(number, pad, y);
  }
  let x = startX;
  let at = 0;
  const draw = (end: number, color: string): void => {
    if (end <= at) return;
    const part = line.text.slice(at, end).replace(/\t/g, '    ');
    ctx.fillStyle = color;
    ctx.fillText(part, x, y);
    x += part.length * cw;
    at = end;
  };
  for (const t of line.tokens) {
    if (t.start >= line.text.length) break;
    draw(t.start, theme.text);
    draw(Math.min(t.end, line.text.length), theme.categories[t.category] ?? theme.text);
  }
  draw(line.text.length, theme.text);
}

/** Draws lines of code; returns the size of the drawing in CSS pixels. Pure with respect to the DOM. */
export function renderCodeImage(
  ctx: Ctx2D,
  lines: readonly ImageLine[],
  theme: ImageTheme,
  options: ImageOptions = {},
  /** Called with the final size before drawing so the caller can size the canvas. */
  size?: (w: number, h: number, scale: number) => void,
): { width: number; height: number } {
  const pad = options.padding ?? 16;
  const fontSize = options.fontSize ?? 14;
  const lh = Math.round(fontSize * (options.lineHeight ?? 1.5));
  const scale = Math.max(1, Math.min(4, options.scale ?? 2));
  const shown = lines.slice(0, options.maxLines ?? 2000);
  ctx.font = `${fontSize}px ${options.fontFamily ?? 'monospace'}`;
  const cw = ctx.measureText('M').width || fontSize * 0.6;
  const first = options.startLine ?? 1;
  const gutter = options.lineNumbers ? (String(first + shown.length).length + 1) * cw : 0;
  const longest = shown.reduce((m, l) => Math.max(m, l.text.length), 0);
  const width = Math.ceil(pad * 2 + gutter + longest * cw);
  const height = pad * 2 + shown.length * lh;
  size?.(width, height, scale);
  ctx.scale(scale, scale);
  if (theme.background) {
    ctx.fillStyle = theme.background;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.textBaseline = 'top';
  ctx.font = `${fontSize}px ${options.fontFamily ?? 'monospace'}`;
  shown.forEach((line, i) => renderImageLine(ctx, line, theme, pad + i * lh, pad + gutter, cw, options.lineNumbers ? String(first + i) : '', pad));
  return { width, height };
}

/** Reads the colours the shadow root draws right now, so the image matches the current theme. */
export function readImageTheme(host: HTMLElement): ImageTheme {
  const win = host.ownerDocument.defaultView;
  const color = (el: Element | null, prop: 'color' | 'backgroundColor'): string =>
    el && win ? win.getComputedStyle(el)[prop] : '';
  const root = host.shadowRoot;
  const base = root?.querySelector('.scroller') ?? host;
  const text = color(base, 'color') || color(host, 'color');
  const categories: Record<string, string> = {};
  root?.querySelectorAll<HTMLElement>('[class*="t-"]').forEach((n) => {
    const m = /(?:^|\s)t-([a-z-]+)/.exec(n.className);
    if (m && !categories[m[1]!]) categories[m[1]!] = color(n, 'color');
  });
  const ln = root?.querySelector('.ln');
  return {
    background: color(base, 'backgroundColor') || color(host, 'backgroundColor'),
    text,
    lineNumber: color(ln ?? null, 'color') || text,
    categories,
  };
}

export type ImageResult = 'copied' | 'downloaded' | 'unavailable';

/** Copies the code image to the clipboard or downloads it as a PNG. */
export async function handleCodeImageExport(
  host: HTMLElement,
  lines: readonly ImageLine[],
  options: ImageOptions & { download?: boolean; fileName?: string } = {},
): Promise<ImageResult> {
  const doc = host.ownerDocument;
  const canvas = doc.createElement('canvas');
  const ctx = canvas.getContext('2d') as unknown as Ctx2D | null;
  if (!ctx) return 'unavailable';
  renderCodeImage(ctx, lines, readImageTheme(host), options, (w, h, s) => {
    canvas.width = Math.ceil(w * s);
    canvas.height = Math.ceil(h * s);
  });
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png'),
  );
  if (!blob) return 'unavailable';
  const win = doc.defaultView;
  const Item = (win as unknown as { ClipboardItem?: typeof ClipboardItem } | null)?.ClipboardItem;
  if (!options.download && Item && win?.navigator.clipboard?.write) {
    try {
      await win.navigator.clipboard.write([new Item({ 'image/png': blob })]);
      return 'copied';
    } catch {
      /* fall through to the download */
    }
  }
  const url = URL.createObjectURL(blob);
  const a = doc.createElement('a');
  a.href = url;
  a.download = options.fileName ?? 'code.png';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'downloaded';
}

export { renderCodeImage as drawCodeImage };

export { handleCodeImageExport as exportCodeImage };
