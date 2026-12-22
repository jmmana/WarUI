/** Import and export (loaded on the first use). */
import {
  readOutline,
  writeOutline,
} from '@warlockcode/warui-core/mind-map/outline';
import {
  writeMindMapSvg,
  type MindMapMarks,
} from '@warlockcode/warui-core/mind-map/svg';
import {
  findTopic,
  getSafeLink,
  listTopics,
  readMindMap,
} from '@warlockcode/warui-core/mind-map/tree';
import type {
  WarMindMapImageFormat,
  WarMindMapOutlineFormat,
  WarMindMapTopic,
} from '@warlockcode/warui-core/mind-map/types';
import type { MindMapBase } from '../mind-map-base.js';

/** Puts an imported map in place; undoable while the user may edit. */
async function applyMap(
  host: MindMapBase,
  next: WarMindMapTopic,
): Promise<boolean> {
  host.canvas.anchor = '';
  if (!host.isEditable) return host.apply(next, 'import');
  return (await host.getEditing())?.commit(next, 'import') ?? false;
}

/** Replaces the map from JSON text. */
export function parseJsonMap(
  host: MindMapBase,
  text: string,
): Promise<boolean> {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return Promise.resolve(false);
  }
  if (!data || typeof data !== 'object' || !('text' in data))
    return Promise.resolve(false);
  return applyMap(host, readMindMap(data));
}

/** Replaces the map from an outline. */
export function parseOutlineMap(
  host: MindMapBase,
  text: string,
): Promise<boolean> {
  if (!text.trim()) return Promise.resolve(false);
  return applyMap(host, readOutline(text));
}

/** The map as an outline. */
export function formatOutline(
  host: MindMapBase,
  format?: WarMindMapOutlineFormat,
): string {
  return writeOutline(host.root, format);
}

/** Turns CSS colours, theme variables included, into what the page computes. */
function createColorResolver(host: MindMapBase): (color: string) => string {
  const probe = host.ownerDocument.createElement('span');
  probe.className = 'probe';
  probe.hidden = true;
  host.renderRoot.append(probe);
  const known = new Map<string, string>();
  return (color) => {
    let found = known.get(color);
    if (!found) {
      probe.style.color = color;
      found = getComputedStyle(probe).color || color;
      known.set(color, found);
    }
    return found;
  };
}

/** What a topic shows besides its text. */
function getMarks(topic: WarMindMapTopic): MindMapMarks {
  return {
    note: topic.note,
    link: getSafeLink(topic.link),
    folded: topic.collapsed ? listTopics(topic).length - 1 : 0,
  };
}

/** The picture of the placed map as SVG source. */
function formatSvg(host: MindMapBase): string {
  const placement = host.canvas.placement;
  if (!placement) throw new Error('war-mind-map: the map is not shown yet');
  const resolveColor = createColorResolver(host);
  const style = getComputedStyle(host);
  const source = writeMindMapSvg(placement, {
    resolveColor,
    font: `${style.fontSize} ${style.fontFamily}`,
    surface: resolveColor('var(--war-color-surface)'),
    text: resolveColor('var(--war-color-on-surface)'),
    accent: resolveColor('var(--war-color-primary)'),
    onAccent: resolveColor('var(--war-color-on-primary)'),
    isRtl: style.direction === 'rtl',
    getText: (id) => host.getName(findTopic(host.root, id)!.topic),
    getLines: (id) => getDrawnLines(host, id),
    getMarks: (id) => getMarks(findTopic(host.root, id)!.topic),
  });
  host.renderRoot.querySelector('.probe')?.remove();
  return source;
}

/** The lines of a topic as the browser wrapped them. */
function getDrawnLines(host: MindMapBase, id: string): string[] | undefined {
  const items = host.renderRoot.querySelectorAll<HTMLElement>('.topic');
  const topic = [...items].find((item) => item.dataset.id === id);
  // Lit puts marker comments beside the text.
  const text = [...(topic?.querySelector('.text')?.childNodes ?? [])].find(
    (child) => child.nodeType === Node.TEXT_NODE && child.textContent,
  );
  if (!(text instanceof Text)) return undefined;
  const range = host.ownerDocument.createRange();
  const lines: string[] = [];
  let top = -1;
  for (let i = 0; i < text.length; i++) {
    range.setStart(text, i);
    range.setEnd(text, i + 1);
    const at = range.getClientRects?.()[0]?.top ?? top;
    if (at > top + 2 || !lines.length) lines.push('');
    top = Math.max(top, at);
    lines.push(lines.pop() + text.data[i]!);
  }
  const icon = findTopic(host.root, id)?.topic.icon;
  if (icon && lines.length) lines[0] = `${icon} ${lines[0]}`;
  return lines.map((line) => line.trim()).filter(Boolean);
}

/** Draws SVG source on a canvas at twice its size. */
async function renderPng(source: string, host: MindMapBase): Promise<Blob> {
  const { width, height } = host.canvas.placement!;
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
  await image.decode();
  const canvas = host.ownerDocument.createElement('canvas');
  const scale = Math.min(2, Math.sqrt(16_000_000 / (width * height)));
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error('war-mind-map: no image')),
      'image/png',
    ),
  );
}

/** A picture of the map. */
export async function createImage(
  host: MindMapBase,
  format: WarMindMapImageFormat = 'svg',
): Promise<Blob> {
  await host.updateComplete;
  const source = formatSvg(host);
  return format === 'png'
    ? renderPng(source, host)
    : new Blob([source], { type: 'image/svg+xml' });
}
