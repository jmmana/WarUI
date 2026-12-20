export const str = (value: unknown): string =>
  typeof value === 'string' ||
  typeof value === 'number' ||
  typeof value === 'boolean'
    ? String(value)
    : '';

export const initials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => [...part][0]!.toUpperCase())
    .join('');

export const clip = (text: string, width: number, size = 6.4): string => {
  const room = Math.max(3, Math.floor(width / size));
  return text.length > room ? `${text.slice(0, room - 1)}…` : text;
};
