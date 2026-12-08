import { readZip, type GridApi } from '@warlockcode/warui-core';
import type { Person } from '../_demo/people.js';

/** Reads an exported .xlsx so a demo can show what was written. */
export function inspectXlsx(bytes: Uint8Array) {
  const entries = readZip(bytes);
  const decoder = new TextDecoder();
  return {
    parts: [...entries.keys()],
    text: (path: string): string => {
      const entry = entries.get(path);
      return entry ? decoder.decode(entry.read()) : '';
    },
  };
}

export type PeopleGrid = GridApi<Person>;

export function exportXlsx(grid: PeopleGrid, options: object) {
  const file = grid.exportData({
    format: 'xlsx',
    download: false,
    ...options,
  } as never) as unknown as { bytes: Uint8Array; fileName: string };
  return { ...file, ...inspectXlsx(file.bytes) };
}

export function excerpt(xml: string, tag: string, length = 600): string {
  const start = xml.indexOf(`<${tag}`);
  return start < 0 ? `(no <${tag}> element)` : xml.slice(start, start + length);
}
