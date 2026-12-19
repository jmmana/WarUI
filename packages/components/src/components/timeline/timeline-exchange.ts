import { type WarTimelineEvent, type WarTimelineItem, fieldText } from './timeline-model.js';

export const iso = (time: number) => new Date(time).toISOString();

export function toCSV(items: readonly WarTimelineItem[]): string {
  const cell = (value: unknown) => {
    let content = fieldText(value);
    // Keep spreadsheets from running a cell as a formula.
    if (/^[=+\-@]/.test(content)) content = `'${content}`;
    return /[",\n]/.test(content)
      ? `"${content.replace(/"/g, '""')}"`
      : content;
  };
  return [
    'id,title,start,end,type,group',
    ...items.map((i) =>
      [
        i.id,
        i.title,
        iso(i.start),
        i.end === undefined ? '' : iso(i.end),
        i.source.type,
        i.source.group,
      ]
        .map(cell)
        .join(','),
    ),
  ].join('\n');
}

export function toICS(items: readonly WarTimelineItem[]): string {
  const stamp = (time: number) => iso(time).replace(/[-:]|\.\d{3}/g, '');
  const text = (value: string) =>
    value.replace(/[\;,]/g, '\\$&').replace(/\n/g, '\\n');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//WarUI//Timeline//EN',
    ...items.flatMap((i) => [
      'BEGIN:VEVENT',
      `UID:${text(i.id)}`,
      `DTSTART:${stamp(i.start)}`,
      ...(i.end === undefined ? [] : [`DTEND:${stamp(i.end)}`]),
      `SUMMARY:${text(i.title)}`,
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
  ].join('\r\n');
}

export function csvRows(text: string): string[][] {
  const rows: string[][] = [[]];
  let value = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quoted) {
      if (c !== '"') value += c;
      else if (text[i + 1] === '"') value += text[++i];
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ',' || c === '\n') {
      rows.at(-1)!.push(value.replace(/\r$/, ''));
      value = '';
      if (c === '\n') rows.push([]);
    } else value += c;
  }
  rows.at(-1)!.push(value.replace(/\r$/, ''));
  return rows.filter((row) => row.some(Boolean));
}

/** Reads iCalendar, JSON or CSV text into events. */
export function parseTimelineFile(text: string): WarTimelineEvent[] {
  const trimmed = text.trim();
  if (trimmed.startsWith('[')) return JSON.parse(trimmed) as WarTimelineEvent[];
  if (trimmed.startsWith('BEGIN:VCALENDAR')) {
    const date = (v: string) =>
      v.replace(
        /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z?))?$/,
        (_, y, m, d, h, min, s, z) =>
          h ? `${y}-${m}-${d}T${h}:${min}:${s}${z}` : `${y}-${m}-${d}`,
      );
    const events: WarTimelineEvent[] = [];
    let current: WarTimelineEvent | undefined;
    // Folded lines continue with a space.
    for (const line of trimmed.replace(/\r?\n[ \t]/g, '').split(/\r?\n/)) {
      const colon = line.indexOf(':');
      const name = line.slice(0, colon).split(';')[0];
      const value = line.slice(colon + 1);
      if (line === 'BEGIN:VEVENT') current = {};
      else if (line === 'END:VEVENT' && current) {
        events.push(current);
        current = undefined;
      } else if (current && name === 'UID') current.id = value;
      else if (current && name === 'SUMMARY')
        current.title = value.replace(/\\([\;,])/g, '$1');
      else if (current && name === 'DTSTART') current.start = date(value);
      else if (current && name === 'DTEND') current.end = date(value);
    }
    return events;
  }
  const [head = [], ...rows] = csvRows(trimmed);
  return rows.map(
    (row) =>
      Object.fromEntries(
        head.map((key, i) => [key, row[i] || undefined]),
      ) as WarTimelineEvent,
  );
}
