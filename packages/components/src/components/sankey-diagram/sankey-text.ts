
export const str = (value: unknown): string =>
  typeof value === 'string' ||
  typeof value === 'number' ||
  typeof value === 'boolean'
    ? String(value)
    : '';

export const clip = (text: string, room: number): string =>
  text.length > room ? `${text.slice(0, room - 1)}…` : text;
